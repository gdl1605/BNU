using Bnu;

namespace MidnightServer
{
    // Use only with an isolated loopback server built with -p:RoomScenario=true.
    public sealed partial class RoomSim
    {
        partial void OnPlayerAdded(Runner player)
        {
            if (player.id != 1 || Players.Count != 2 || TeamCount != 4) return;
            var host = Players[0];
            host.pos = player.pos = Campus.Doors[10];
            host.grace = 0;
            player.grace = 30;
            host.round.Level[4] = 2;
            host.round.Tokens = 10;
            host.bioCd = 80;
            host.weapon = Item.Critter;
            host.critterKind = 3;
            host.critterMag = 2;
            player.round.Level[0] = player.round.Level[2] = 2;

            // P5 belongs to P1's team. Death away from the office leaves a card to clear.
            var ally = new Runner(4, Seed, TeamCount, SharedClock) { grace = 0 };
            Players.Add(ally);
            Damage(ally, 100);
        }
    }
}
