using System;
using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed class SearchSlot
    {
        public Item item, leftover;
        public int ammunition, kits;
        public bool empty, taken, considered;
        public float begins, finishes;
        public string Name => item!=null?item.name:ammunition>0?"备用弹药":kits>0?"野战治疗剂":"空位";
        public int Value => item!=null?item.value:0;
    }
    public partial class Cache
    {
        public List<SearchSlot> searchSlots;
        public float searchTime;
    }
    public sealed partial class Round
    {
        public Cache SearchCache {get;private set;}
        public bool SearchActive => SearchCache!=null;
        public int SearchRevealedIndex=-1, SearchLastGain;
        public float SearchGlow, SearchTransferPulse;
        float searchDoneTime;
        bool searchDone;
        public bool SearchDone => searchDone;
        public string SearchFeedback {get;private set;}
        public List<SearchSlot> SearchSlots => SearchCache?.searchSlots;
        public float SearchTime => SearchCache==null?0:SearchCache.searchTime;
        public bool SearchFinished {
            get {if(SearchSlots==null)return false;foreach(var s in SearchSlots)if(!SearchReady(s))return false;return true;}
        }
        public bool SearchReady(SearchSlot slot) => SearchTime>=slot.finishes;
        public bool SearchProtected(Item item) => item==Core.loot || item==Archive.loot || item.id==rules.contract.id;
        public void OpenSearch(Cache cache)
        {
            if(cache==null || cache.open) return;
            cache.playerClaimed=true;
            SearchCache=cache; NoticeTime=0; Progress=0;searchDone=false;searchDoneTime=0;
            SearchFeedback="自动收取中，移动可随时离开";
            SearchGlow=SearchTransferPulse=0;SearchRevealedIndex=-1;
            if(cache.searchSlots==null)
            {
                var slots=new List<SearchSlot>();
                int rounds=Weapon.size*(cache.supplies==null?0:cache.supplies.magazines);
                var main=new SearchSlot{item=cache.loot};
                var a=new SearchSlot{ammunition=rounds,empty=rounds==0};
                var salvage=new[] {
                    new Item{id="salvage-relay",name="微型继电器",value=95,pool="salvage"},
                    new Item{id="salvage-wire",name="镀银接线",value=45,pool="salvage"},
                    new Item{id="salvage-lens",name="校准镜片",value=140,pool="salvage"},
                    new Item{id="salvage-cell",name="备用电容",value=75,pool="salvage"}
                };
                var extras=Array.FindAll(rules.items,i=>i.pool=="rare" && i.id!=cache.loot.id);
                var b=new SearchSlot{item=cache.airdrop && extras.Length>0?extras[UnityEngine.Random.Range(0,extras.Length)].Copy(true):salvage[UnityEngine.Random.Range(0,salvage.Length)]};
                var medical=new SearchSlot{kits=cache.supplies==null?0:cache.supplies.kits};medical.empty=medical.kits==0;
                if(cache.core || cache.loot.pool=="rare" || cache.airdrop || cache.rivalPack || cache.archive || cache.roof) {slots.Add(a);slots.Add(medical);slots.Add(b);slots.Add(main);}
                else {slots.Add(a);slots.Add(main);slots.Add(medical);slots.Add(b);}
                float t=.15f;
                foreach(var s in slots)
                {
                    s.begins=t;
                    float seconds=s.empty?.35f:s.item!=null?(s.item.id=="survey"?1.25f:s.item.id=="chronicle"?2.1f:s.item.pool=="echo"?1.85f:s.Value>=700?1.35f:.95f):.65f;
                    s.finishes=t+seconds*Role.search;t=s.finishes+.14f;
                }
                cache.searchSlots=slots;
            }
            foreach(var slot in cache.searchSlots)slot.considered=slot.taken;
            Sound?.Invoke("scan");
        }
        public void CloseSearch()
        {
            if(SearchActive)
                for(int i=0;i<SearchSlots.Count;i++)
                {
                    var s=SearchSlots[i];
                    if(s.leftover!=null)SearchSlots[i]=new SearchSlot{item=s.leftover,begins=0,finishes=0};
                }
            SearchCache=null;Progress=0;searchDone=false;searchDoneTime=0;
        }
        public void StepSearch(float dt)
        {
            if(!SearchActive)return;
            if(Result!=Outcome.Active || FlatDistance(Eye,SearchCache.position)>rules.searchRadius+1){CloseSearch();return;}
            SearchGlow=Mathf.Max(0,SearchGlow-dt);SearchTransferPulse=Mathf.Max(0,SearchTransferPulse-dt);
            if(searchDone)
            {
                searchDoneTime+=dt;
                if(searchDoneTime>=.55f){Tell(SearchFeedback);CloseSearch();}
                return;
            }
            float previous=SearchCache.searchTime;SearchCache.searchTime+=dt;
            for(int i=0;i<SearchSlots.Count;i++)
            {
                var s=SearchSlots[i];
                if(previous<s.finishes && SearchTime>=s.finishes)
                {
                    Sound?.Invoke(s.item!=null&&(s.Value>=700 || s.item.id=="survey")?"rare":s.empty?"tick":"scan");
                    SearchGlow=.85f;SearchRevealedIndex=i;
                }
                if(SearchReady(s) && !s.considered)ConsiderSearchSlot(i);
            }
            foreach(var s in SearchSlots)if(!s.considered)return;
            searchDone=true;searchDoneTime=0;
            bool empty=true;foreach(var s in SearchSlots)if(!s.taken || s.leftover!=null)empty=false;
            if(empty)FinishChest(SearchCache);
            SearchFeedback=SearchCache.archive && HasManuscript?"手稿入包，警报已响，跟随绿色箭头撤离":empty?"已收取，前往绿色撤离区":"已保留高价值物资，前往绿色撤离区";
        }
        void ConsiderSearchSlot(int index)
        {
            var cache=SearchCache;var slot=SearchSlots[index];
            slot.considered=true;
            if(slot.taken)return;
            Item displaced=null;
            if(slot.item!=null)
            {
                if(Bag.Count>=Capacity)
                {
                    foreach(var item in Bag)
                        if(!SearchProtected(item) && (displaced==null || item.value<displaced.value))displaced=item;
                    if(displaced==null || (!SearchProtected(slot.item) && displaced.value>=slot.Value))return;
                    Bag.Remove(displaced);
                }
                Bag.Add(slot.item);Bag.Sort((a,b)=>b.value.CompareTo(a.value));
                SearchLastGain=slot.Value-(displaced==null?0:displaced.value);SearchTransferPulse=1;
                if(cache.core && slot.item==cache.loot)CoreTaken(cache);
                if(cache.archive && slot.item==cache.loot)ArchiveTaken();
            }
            Reserve+=slot.ammunition;Kits+=slot.kits;slot.taken=true;
            if(!slot.empty)Sound?.Invoke("pickup");
            if(displaced!=null)slot.leftover=displaced;
        }
    }
}
