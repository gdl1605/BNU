using System;
using UnityEngine;

namespace Jingshi
{
    // Only controls travel towards the host. Both players use the same simulation there.
    [Serializable] public struct PeerCommand
    {
        public Command held;
        public float yaw,pitch;
        public int taps;
        public const int Jump=1,Slide=2,Knife=4,Rifle=8,Swap=16,Heal=32,Reload=64,
            Dash=128,Scan=256,Cancel=512,Trigger=1024;
        public void Execute(Round r)
        {
            r.Yaw=yaw; r.Pitch=pitch;
            if(r.Downed){taps=0;held=default;return;}
            if(r.SearchActive || r.Mantling)
            {
                if(r.SearchActive && ((taps&Cancel)!=0 || held.move.sqrMagnitude>0))r.CloseSearch();
                taps=0;return;
            }
            if((taps&Slide)!=0 && held.run)r.StartSlide(held.move);
            if((taps&Jump)!=0)r.Jump();
            if((taps&Knife)!=0)r.EquipBlade(true);
            if((taps&Rifle)!=0)r.EquipBlade(false);
            if((taps&Swap)!=0)r.EquipBlade(!r.Blade);
            if((taps&Heal)!=0)r.Heal();
            if((taps&Reload)!=0)r.StartReload();
            if((taps&Dash)!=0)r.Burst(held.move);
            if((taps&Scan)!=0)r.Pulse();
            taps=0;
        }
    }

    public sealed partial class RaidGame
    {
        PeerCommand ReadPeerCommand(float dt)
        {
            var command=new PeerCommand{yaw=round.Yaw,pitch=round.Pitch};
            bool pause=Input.GetKeyDown(KeyCode.P)||Input.GetKeyDown(KeyCode.Escape);
            bool map=Input.GetKeyDown(KeyCode.M)||Input.GetKeyDown(KeyCode.Tab);
            if(EditPanel(pause))return command;
            if(mode==ScreenMode.Map)
            {
                if(pause||map)SetMode(ScreenMode.Action);
                if(Input.GetKeyDown(KeyCode.T))CycleTarget();
                return command;
            }
            if(mode!=ScreenMode.Action || !Application.isFocused)return command;
            var move=new Vector2(Key(KeyCode.D)-Key(KeyCode.A),Key(KeyCode.W)-Key(KeyCode.S));
            if(round.SearchActive)
            {
                if(map || pause || move.sqrMagnitude>0)command.taps=PeerCommand.Cancel;
                return command;
            }
            if(map || pause)
            {
                SetMode(map?ScreenMode.Map:ScreenMode.Paused);
                return command;
            }
            if(round.Mantling)return command;
            if(Input.GetKeyDown(KeyCode.T))CycleTarget();
            bool shift=Input.GetKey(KeyCode.LeftShift)||Input.GetKey(KeyCode.RightShift);
            bool crouch=Input.GetKeyDown(KeyCode.X);
            if(shift && (crouch || Input.GetKeyDown(KeyCode.LeftControl)|| Input.GetKeyDown(KeyCode.RightControl)))
                command.taps|=PeerCommand.Slide;
            if(crouch)crouchToggle=!crouchToggle;
            if(Input.GetKeyDown(KeyCode.Space))command.taps|=PeerCommand.Jump;
            if(Input.GetKeyDown(KeyCode.C))command.taps|=PeerCommand.Dash;
            if(shift || (command.taps&(PeerCommand.Dash|PeerCommand.Jump))!=0)crouchToggle=false;
            if(Input.GetKeyDown(KeyCode.F))command.taps|=PeerCommand.Scan;
            if(Input.GetKeyDown(KeyCode.R))command.taps|=PeerCommand.Reload;
            if(Input.GetKeyDown(KeyCode.Q))command.taps|=PeerCommand.Heal;
            if(Input.GetKeyDown(KeyCode.Alpha1))command.taps|=PeerCommand.Rifle;
            if(Input.GetKeyDown(KeyCode.Alpha3)||Input.GetKeyDown(KeyCode.Alpha2))command.taps|=PeerCommand.Knife;
            if(Input.GetKeyDown(KeyCode.V)||Mathf.Abs(Input.mouseScrollDelta.y)>.01f)command.taps|=PeerCommand.Swap;
            if(Input.GetKeyDown(KeyCode.I))view.Inspect(round);
            if(Input.GetMouseButtonDown(0)||Input.GetKeyDown(KeyCode.J))command.taps|=PeerCommand.Trigger;
            command.held=new Command{
                move=move,run=shift,aim=Input.GetMouseButton(1)||Input.GetMouseButtonDown(1),
                fire=Input.GetMouseButton(0)||Input.GetMouseButtonDown(0)||Input.GetKey(KeyCode.J),
                crouch=crouchToggle||Input.GetKey(KeyCode.LeftControl)||Input.GetKey(KeyCode.RightControl),
                use=Input.GetKey(KeyCode.E)
            };
            float sensitivity=1.3f*(command.held.aim&&!round.Blade?profile.adsSensitivity/round.Weapon.zoom:profile.sensitivity);
            command.yaw=round.Yaw+=Input.GetAxisRaw("Mouse X")*sensitivity+dt*104*(Key(KeyCode.RightArrow)-Key(KeyCode.LeftArrow));
            command.pitch=round.Pitch=Mathf.Clamp(round.Pitch+Input.GetAxisRaw("Mouse Y")*sensitivity+
                dt*75*(Key(KeyCode.UpArrow)-Key(KeyCode.DownArrow)),-78,78);
            return command;
        }
    }
}
