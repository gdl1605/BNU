using System;
using System.Collections.Generic;

namespace Jingshi
{
    // Negative item references address fixed box cargo. Positive references address the packet table.
    [Serializable] public sealed class PeerLoot
    {
        [Serializable] public sealed class Cargo
        {
            public string id,name,pool;
            public int value;
            public bool airdrop;
        }
        [Serializable] public sealed class Slot
        {
            public int item,leftover,ammunition,kits,flags;
            public float begins,finishes;
        }
        [Serializable] public sealed class Scan
        {
            public int cache;
            public float time;
            public Slot[] slots;
        }
        public Cargo[] items;
        public int[] bag,opened,claimed;
        public Scan[] scans;
        public int search=-1,near=-1,revealed=-1,gain;
        public string zone,feedback;
        public bool done;
        public float opening,alarm,progress,glow,transfer,doneTime;

        public void Capture(Round r) {r.CapturePeerLoot(this);}
        public void Apply(Round r) {r.ApplyPeerLoot(this);}
    }

    public sealed partial class Round
    {
        int PeerCargoReference(Item item,List<Item> table)
        {
            if(item==null)return 0;
            for(int i=0;i<Chests.Count;i++)
                if(ReferenceEquals(item,Chests[i].loot) ||
                    (Chests[i].core && ReferenceEquals(item,Core.loot)) ||
                    (Chests[i].archive && ReferenceEquals(item,Archive.loot)))return -i-1;
            int index=table.IndexOf(item);
            if(index<0){index=table.Count;table.Add(item);}
            return index+1;
        }

        internal void CapturePeerLoot(PeerLoot packet)
        {
            var cargo=new List<Item>();
            packet.bag=new int[Bag.Count];
            for(int i=0;i<Bag.Count;i++)packet.bag[i]=PeerCargoReference(Bag[i],cargo);
            packet.opened=new int[(Chests.Count+31)/32];
            packet.claimed=new int[packet.opened.Length];
            var scans=new List<PeerLoot.Scan>();
            for(int c=0;c<Chests.Count;c++)
            {
                var cache=Chests[c];
                if(cache.open)packet.opened[c/32]|=1<<(c%32);
                if(cache.playerClaimed)packet.claimed[c/32]|=1<<(c%32);
                if(cache.searchSlots==null || cache.open && cache!=SearchCache)continue;
                var scan=new PeerLoot.Scan {cache=c,time=cache.searchTime,slots=new PeerLoot.Slot[cache.searchSlots.Count]};
                for(int n=0;n<scan.slots.Length;n++)
                {
                    var s=cache.searchSlots[n];
                    scan.slots[n]=new PeerLoot.Slot {
                        item=PeerCargoReference(s.item,cargo),leftover=PeerCargoReference(s.leftover,cargo),
                        ammunition=s.ammunition,kits=s.kits,begins=s.begins,finishes=s.finishes,
                        flags=(s.empty?1:0)|(s.taken?2:0)|(s.considered?4:0)
                    };
                }
                scans.Add(scan);
            }
            packet.scans=scans.ToArray();
            packet.items=new PeerLoot.Cargo[cargo.Count];
            for(int i=0;i<cargo.Count;i++)
            {
                var item=cargo[i];packet.items[i]=new PeerLoot.Cargo {
                    id=item.id,name=item.name,pool=item.pool,value=item.value,airdrop=item.airdrop
                };
            }
            packet.search=SearchCache==null?-1:Chests.IndexOf(SearchCache);
            packet.near=Near==null?-1:Chests.IndexOf(Near);
            packet.zone=Zone==null?null:Zone.id;
            packet.opening=ArchiveOpening;packet.alarm=ArchiveAlarm;packet.progress=Progress;
            packet.feedback=SearchFeedback;packet.done=searchDone;packet.doneTime=searchDoneTime;
            packet.glow=SearchGlow;packet.transfer=SearchTransferPulse;
            packet.revealed=SearchRevealedIndex;packet.gain=SearchLastGain;
        }

        Item PeerResolveCargo(int reference,Item[] table)
        {
            if(reference==0)return null;
            if(reference>0)return reference<=table.Length?table[reference-1]:null;
            int index=-reference-1;
            if(index<0 || index>=Chests.Count)return null;
            var cache=Chests[index];
            // Core and archive properties use object identity to report carried objectives.
            if(cache.core)return Core.loot;
            if(cache.archive)return Archive.loot;
            return cache.loot;
        }

        internal void ApplyPeerLoot(PeerLoot packet)
        {
            var table=new Item[packet.items==null?0:packet.items.Length];
            for(int i=0;i<table.Length;i++)
            {
                var item=packet.items[i];table[i]=new Item {
                    id=item.id,name=item.name,pool=item.pool,value=item.value,airdrop=item.airdrop
                };
            }
            for(int i=0;i<Chests.Count;i++)
            {
                var cache=Chests[i];
                bool opened=packet.opened!=null && i/32<packet.opened.Length && (packet.opened[i/32]&(1<<(i%32)))!=0;
                if(opened && !cache.open)
                {
                    if(!cache.drop && !cache.archive && !cache.roof)walls.Remove(CacheBounds(cache.position));
                    cache.open=true;
                }
                if(packet.claimed!=null && i/32<packet.claimed.Length)
                    cache.playerClaimed=(packet.claimed[i/32]&(1<<(i%32)))!=0;
            }
            if(packet.scans!=null)foreach(var scan in packet.scans)
            {
                if(scan.cache<0 || scan.cache>=Chests.Count)continue;
                var cache=Chests[scan.cache];cache.searchTime=scan.time;
                if(cache.searchSlots==null)cache.searchSlots=new List<SearchSlot>();
                while(cache.searchSlots.Count<scan.slots.Length)cache.searchSlots.Add(new SearchSlot());
                if(cache.searchSlots.Count>scan.slots.Length)cache.searchSlots.RemoveRange(scan.slots.Length,cache.searchSlots.Count-scan.slots.Length);
                for(int i=0;i<scan.slots.Length;i++)
                {
                    var source=scan.slots[i];var target=cache.searchSlots[i];
                    target.item=PeerResolveCargo(source.item,table);target.leftover=PeerResolveCargo(source.leftover,table);
                    target.ammunition=source.ammunition;target.kits=source.kits;
                    target.begins=source.begins;target.finishes=source.finishes;
                    target.empty=(source.flags&1)!=0;target.taken=(source.flags&2)!=0;target.considered=(source.flags&4)!=0;
                }
            }
            Bag.Clear();
            if(packet.bag!=null)foreach(int reference in packet.bag)
            {
                var item=PeerResolveCargo(reference,table);if(item!=null)Bag.Add(item);
            }
            SearchCache=packet.search>=0 && packet.search<Chests.Count?Chests[packet.search]:null;
            Near=packet.near>=0 && packet.near<Chests.Count?Chests[packet.near]:null;
            Zone=TookShuttle?ShuttleStop:packet.zone==null?null:Array.Find(map.exits,e=>e.id==packet.zone);
            ArchiveOpening=packet.opening;ArchiveAlarm=packet.alarm;Progress=packet.progress;
            SearchFeedback=packet.feedback;searchDone=packet.done;searchDoneTime=packet.doneTime;
            SearchGlow=packet.glow;SearchTransferPulse=packet.transfer;
            SearchRevealedIndex=packet.revealed;SearchLastGain=packet.gain;
        }
    }
}
