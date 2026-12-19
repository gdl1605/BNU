using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    public partial class Cache
    {
        public bool rivalPack, playerClaimed;
        public string rivalName;
    }

    public sealed partial class Round
    {
        readonly HashSet<Rival> droppedRivalPacks=new HashSet<Rival>();

        public bool CanClaim(Cache cache)
        {
            if(Result!=Outcome.Active || cache==null || cache.open || cache.drop || cache.roof || cache.airdrop || cache.archive || cache.core || cache.rivalPack)
                return false;
            // Only fixed boxes have a stable id. Keep the starter box for the player's first search.
            if(cache.id==null || cache.id=="cache-01")return false;
            if(cache.playerClaimed || cache.searchSlots!=null || cache.searchTime>0 || SearchCache==cache)
                return false;
            return !(Near==cache && Progress>0);
        }

        public bool Claim(Rival rival)
        {
            if(rival==null || !rival.Active || rival.cargo!=null || !CanClaim(rival.target)) return false;
            var cache=rival.target;
            // Transfer the original instance. Marking the source open wins competing claims in this step.
            cache.open=true;
            rival.cargo=cache.loot;
            walls.Remove(CacheBounds(cache.position));
            if(Near==cache)
            {
                Near=null;
                Progress=0;
                Tell("附近物资已被其他回收员取走");
                Sound?.Invoke("tick");
            }
            return true;
        }

        public void DropRivalPack(Rival rival)
        {
            if(rival==null || !droppedRivalPacks.Add(rival)) return;
            var cargo=rival.cargo;
            if(cargo==null)
                cargo=new Item{id="dogtag",name="回收员铭牌",value=360,pool="salvage"};
            var position=rival.feet;
            position.y=0;
            var pack=new Cache {
                position=position, drop=true, rivalPack=true,
                rivalName=rival.site==null?"回收员":rival.site.name,
                loot=cargo,
                supplies=new Pool{id="rival-pack",magazines=1,kits=1}
            };
            Chests.Add(pack);
            rival.cargo=null;
        }
    }
}
