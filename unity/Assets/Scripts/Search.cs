using System;
using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public sealed class SearchSlot
    {
        public Item item;
        public int ammunition, kits;
        public bool empty, taken;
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
        public bool SearchAutoTake;
        float searchHeld;
        public List<SearchSlot> SearchSlots => SearchCache?.searchSlots;
        public float SearchTime => SearchCache==null?0:SearchCache.searchTime;
        public bool SearchFinished => SearchSlots!=null && SearchTime>=SearchSlots[SearchSlots.Count-1].finishes;
        public bool SearchReady(SearchSlot slot) => SearchTime>=slot.finishes;

        public void OpenSearch(Cache cache)
        {
            if(cache==null || cache.open) return;
            SearchCache=cache;
            NoticeTime=0;
            SearchAutoTake=false;
            searchHeld=0;
            Progress=0;
            if(cache.searchSlots==null)
            {
                // Supply stacks preserve the original box's exact ammunition and healing totals.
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
                var b=new SearchSlot{item=salvage[UnityEngine.Random.Range(0,salvage.Length)]};
                var medical=new SearchSlot{kits=cache.supplies==null?0:cache.supplies.kits};
                medical.empty=medical.kits==0;
                if(cache.core || cache.loot.pool=="rare") {slots.Add(a);slots.Add(medical);slots.Add(b);slots.Add(main);}
                else {slots.Add(a);slots.Add(main);slots.Add(medical);slots.Add(b);}
                float t=.16f;
                foreach(var s in slots)
                {
                    s.begins=t;
                    float seconds=s.empty?.48f:s==main?(cache.core?1.82f:cache.loot.pool=="rare"?1.28f:.93f):s==b?.80f:.65f;
                    s.finishes=t+seconds*Role.search;
                    t=s.finishes+.12f;
                }
                cache.searchSlots=slots;
            }
            Sound?.Invoke("pulse");
        }

        public void SearchHold(float dt,bool held)
        {
            if(!SearchActive) return;
            float before=searchHeld;
            searchHeld=held?searchHeld+dt:0;
            if(before<.5f && searchHeld>=.5f) {SearchAutoTake=true;TakeSearchReady();}
        }

        public void CloseSearch()
        {
            SearchCache=null;
            SearchAutoTake=false;
            searchHeld=0;
            Progress=0;
        }

        public void StepSearch(float dt)
        {
            if(!SearchActive) return;
            if(Result!=Outcome.Active || FlatDistance(Eye,SearchCache.position)>rules.searchRadius+1)
            { CloseSearch();return; }
            float previous=SearchCache.searchTime;
            SearchCache.searchTime+=dt;
            foreach(var slot in SearchSlots)
            {
                if(previous<slot.finishes && SearchTime>=slot.finishes)
                {
                    Sound?.Invoke(slot.item!=null?"loot":"hit");
                    if(slot.empty) slot.taken=true;
                }
            }
            if(SearchAutoTake) TakeSearchReady();
            CompleteSearch();
        }

        public void TakeSearchSlot(int index)
        {
            if(!SearchActive || index<0 || index>=SearchSlots.Count) return;
            var c=SearchCache;
            var slot=SearchSlots[index];
            if(slot.taken || !SearchReady(slot)) return;
            if(slot.item!=null)
            {
                if(Bag.Count>=Capacity)
                {
                    Bag.Sort((a,b)=>b.value.CompareTo(a.value));
                    var last=Bag[Bag.Count-1];
                    if(last.value>=slot.Value) {SearchAutoTake=false;Tell("背包已满   /   保留当前高价值物资");return;}
                    Bag.RemoveAt(Bag.Count-1);
                    Tell("替换 "+last.name+"   /   收取 "+slot.Name);
                }
                else Tell("收取 "+slot.Name+"   +"+slot.Value);
                Bag.Add(slot.item);
                Bag.Sort((a,b)=>b.value.CompareTo(a.value));
                if(c.core && slot.item==c.loot) CoreTaken(c);
            }
            Reserve+=slot.ammunition;
            Kits+=slot.kits;
            slot.taken=true;
            Sound?.Invoke("loot");
            CompleteSearch();
        }

        void CompleteSearch()
        {
            if(!SearchActive) return;
            foreach(var s in SearchSlots) if(!s.taken) return;
            var cache=SearchCache;
            FinishChest(cache);
            CloseSearch();
        }

        public void TakeSearchReady()
        {
            if(!SearchActive) return;
            int count=SearchSlots.Count;
            for(int i=0;i<count && SearchActive;i++) TakeSearchSlot(i);
        }
    }
}
