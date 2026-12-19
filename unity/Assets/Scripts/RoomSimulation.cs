using UnityEngine;
namespace Jingshi
{
    public sealed partial class RaidGame
    {
        // Simulation lives on the host. A cache can be released and resumed but
        // at most one player has its search tray open during a simulation step.
        void DriveRoom(PeerCommand mine,float dt)
        {
            var a=round;var b=round.Opponent;
            bool tap=(guestCommand.taps&PeerCommand.Trigger)!=0;
            mine.Execute(a);guestCommand.Execute(b);
            var remote=guestCommand.held;
            remote.fire|=tap;
            float left=dt;
            while(left>0 && a.Result==Outcome.Active && b.Result==Outcome.Active)
            {
                float step=Mathf.Min(left,1f/60);
                a.Step(step,mine.held);
                if(a.Result==Outcome.Active && b.Result==Outcome.Active)b.Step(step,remote);
                if(a.Coop && a.Result==Outcome.Active && b.Result==Outcome.Active)
                {
                    bool beforeA=a.Downed,beforeB=b.Downed;
                    a.CoopPatrol(step);
                    if(!beforeA && a.Downed)a.FallForAid();
                    if(!beforeB && b.Downed)b.FallForAid();
                    if(a.Downed && b.Downed)a.Result=b.Result=Outcome.Down;
                }
                left-=step;
            }
            if(a.Result!=Outcome.Active || b.Result!=Outcome.Active)
            {
                if(a.Result==Outcome.Timeout || b.Result==Outcome.Timeout)a.Result=b.Result=Outcome.Timeout;
                else if(a.Coop && (a.Result==Outcome.Extracted || b.Result==Outcome.Extracted))
                    a.Result=b.Result=Outcome.Extracted;
                else if(a.Coop)a.Result=b.Result=Outcome.Down;
                else if(a.Result==Outcome.Extracted)b.Result=Outcome.Outrun;
                else if(b.Result==Outcome.Extracted)a.Result=Outcome.Outrun;
                else if(a.Result==Outcome.Down)b.Result=Outcome.Victory;
                else if(b.Result==Outcome.Down)a.Result=Outcome.Victory;
                a.CloseSearch();b.CloseSearch();
            }
            poseWait-=dt;
            if(poseWait>0 && a.Result==Outcome.Active && !outgoing.shot)return;
            poseWait=.04f;
            if(a.Coop)outgoing.fieldState.Capture(a);
            outgoing.host.Capture(a);
            outgoing.guest.Capture(b);
            outgoing.cargo.Capture(b);
            outgoing.hostItems=a.Bag.ToArray();
            JingshiSend("s"+JsonUtility.ToJson(outgoing));
            outgoing.cues.Clear();outgoing.shot=false;
        }

        void DriveGuest(PeerCommand cmd,float dt)
        {
            if(round.Result!=Outcome.Active)return;
            var h=cmd.held;
            commandWait-=dt;
            if(commandWait<=0 || cmd.taps!=0 || lastControls.move!=h.move ||
                lastControls.fire!=h.fire || lastControls.aim!=h.aim || lastControls.use!=h.use ||
                lastControls.crouch!=h.crouch || lastControls.run!=h.run)
            {
                lastControls=h;
                JingshiSend("i"+JsonUtility.ToJson(cmd));
                commandWait=1f/30;
            }
            if(receivedGuest)round.Eye=Vector3.Lerp(round.Eye,guestPosition,1-Mathf.Exp(-36*dt));
        }

        void ReceiveSnapshot(RoomState state)
        {
            var remote=round.Opponent;
            if(round.Coop)state.fieldState.Apply(round);
            int ammo=remote.Ammo;
            state.host.Apply(remote,false);
            if(remote.Ammo<ammo)PlayTone("shot");
            remote.Bag.Clear();
            if(state.hostItems!=null)remote.Bag.AddRange(state.hostItems);
            var last=round.Eye;
            state.guest.Apply(round,true);
            guestPosition=round.Eye;
            if(receivedGuest && (guestPosition-last).sqrMagnitude<4 && round.Result==Outcome.Active)round.Eye=last;
            receivedGuest=true;
            state.cargo.Apply(round);
            if(state.cues!=null)foreach(var sound in state.cues)PlayTone(sound);
            if(state.shot)round.Beam?.Invoke(state.trace);
        }
    }
}
