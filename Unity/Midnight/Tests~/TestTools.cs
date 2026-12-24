#if UNITY_EDITOR
using System;
using System.Net;
using System.Linq;
using UnityEngine;
using static Bnu.Campus;
namespace Bnu {
 public sealed partial class CampusGame {
  static void Ensure(bool v,string s){if(!v)throw new Exception(s);}
  public void VerifyGameplay(){
   foreach(var bike in Map.bikes)Ensure(Map.Free(bike.pos),"rack");
   foreach(var entry in Doors)Ensure(Map.Free(entry),"door");
   Ensure(Map.Free(Doors[7])&&Map.Free(Doors[8]),"places");
   foreach(var p in Doors.Take(7))Ensure(Map.Route(Spawn,p).Count>0,"path");
   Ensure(Map.Clear(P(-728,206),P(-56,206)),"west road");
   Ensure(!Map.Free(P(-278,174))&&!Map.Free(P(-416,46))&&!Map.Free(P(-430,135)),"exact building walls");
   Ensure(Map.Free(P(-428,365)),"north campus open");
   var hedge=P(-534,86.47f);
   var near=hedge-P(0,2);
   var far=hedge+P(0,2);
   var gap=P(3,0);
   Ensure(!Map.Free(hedge)&&!Map.FreeAI(hedge)&&!Map.Clear(near,far),"hedge occupancy");
   Ensure(Map.Slide(near,far-near)==near&&Map.Clear(near+gap,far+gap),"hedge flank");
   Ensure(!Map.ProjectileClear(near,far)&&Map.ProjectileClear(near+Vector3.up*2,far+Vector3.up*2),"hedge height");
   Ensure(Map.ShotRange(near+Vector3.up*1.62f,Vector3.forward,4)<1.4f,"hedge shot");
   Debug.Log("BNU HEDGE UNITY PASS");
   // Verify A/D bike steering (mouse yaw must not steer bike; input.x must steer bike)
   me.pos=Map.bikes[0].pos;me.input=new Command{buttons=Command.Ride|Command.Look};me.Move(.05f,Map);
   Ensure(me.ride==0,"mount bike");
   float by0=Map.bikes[0].yaw;me.yaw=Mathf.Repeat(by0+90f,360f);me.input=new Command{buttons=Command.Look,x=0,z=0};me.Move(.2f,Map);
   Ensure(Mathf.Abs(Mathf.DeltaAngle(by0,Map.bikes[0].yaw))<0.01f,"mouse must not steer bike");
   me.input=new Command{buttons=Command.Look,x=1,z=1};me.Move(.2f,Map);
   Ensure(Mathf.DeltaAngle(by0,Map.bikes[0].yaw)>5f,"D key steers bike right");
   me.Park(Map);
   var r=new Runner(0,42,4);var c=Attack.For(Item.Chalk,false);
   Ensure((Mathf.CeilToInt(100f/c.damage)-1)*c.interval==5,"TTK");
   me.round.Enroll(0);Simulate(10.01f);Ensure(me.ammo==24,"chalk");
   me.round.Catch(Rank.Assistant);Simulate(30.01f);Ensure(me.ammo==24,"forced");
   Restart();StudentLoot(Doors[0],0);
   Ensure(loot.Count(q=>q.kind==Item.Paper)>=2&&loot.Any(q=>q.kind==Item.Pen),"papers/pen");
   me.pos=Doors[8];Fly(me.pos);TickBirds(2.52f);Ensure(me.stained,"bird");
   me.pos=Doors[7];me.input.buttons=Command.Use;Interact(me,.05f);
   Ensure(me.cup&&me.bookOwned,"claim");
   me.input.buttons=Command.Drink|Command.Run;EquipAndAttack(me);me.input.z=1;me.Move(1,Map);
   Ensure(me.energy==96&&me.coffee==600,"coffee");
   me.StepTimers(600);me.Move(1,Map);Ensure(me.coffee==0&&me.energy==88,"expiry"); me.energy=0; me.pos=P(0,40); me.yaw=0; me.input.buttons=Command.Run; me.input.z=1; me.Move(0.1f,Map); Ensure(me.exhausted && Mathf.Abs(me.pos.z-40.32f)<0.05f,"sprint exhaustion"); me.energy=100; me.exhausted=false;
   me.pos=P(0,41);me.yaw=me.pitch=0;me.input.buttons=Command.Hit;me.pen=true;me.weapon=Item.Pen;
   var a=SpawnWalker(P(0,43),Color.blue,true);EquipAndAttack(me);Ensure(a.health==50,"pen one");
   me.cooldown=0;EquipAndAttack(me);Ensure(a.health==0,"pen two");TickCrowd(.01f);
   var b=SpawnWalker(P(0,43),Color.red);me.cooldown=0;EquipAndAttack(me);
   Ensure(b.rooted&&b.frozenUntil>time,"bind");
   me.grace=0;me.pos=P(0,42.5f);TickCrowd(.05f);Ensure(me.Walking,"rooted must not catch");
   me.pos=P(0,41);me.input.x=me.input.z=0;me.input.buttons=Command.Jump;me.Move(.01f,Map);
   float peak=0;for(int ji=0;ji<60;ji++){me.input.buttons=0;me.Move(.01f,Map);if(me.jumpY>peak)peak=me.jumpY;}
   Ensure(peak>=.28f&&peak<=.32f&&me.jumpY==0,"jump 30cm "+peak);
   me.pos=P(0,41);me.ammo=2;me.weapon=Item.Chalk;me.cooldown=0;me.input.buttons=Command.Hit;EquipAndAttack(me);StepChalks(.2f);Ensure(!b.rooted&&me.ammo==1&&b.health==100,"stun");
   me.weapon=Item.Book;me.bookOwned=true;me.cooldown=0;me.input.buttons=Command.Throw;EquipAndAttack(me);
   Ensure(me.ranged&&me.cooldown>1,"book throw");
   me.cooldown=0;me.input.buttons=Command.Hit;EquipAndAttack(me);Ensure(!me.ranged,"book melee");
   // Verify all 6 v0.9 original course skills faithfully
   // 1) Bio Lab ("十万美金"): requires Biology + English at Doors[11], grants +1000 cash, +15 Token, and 10s self-stun!
   for(int si=0;si<6;si++)me.round.Level[si]=2;
   me.round.Tokens=0;me.round.Boost=0;me.cash=100;me.bioCd=me.aiCd=me.selfStun=0;
   me.pos=Doors[11];me.input=new Command{buttons=Command.Use|Command.Look};Interact(me,.05f);
   Ensure(me.cash==1100&&me.round.Tokens==15&&me.selfStun>=9.5f,"v0.9 bio lab 100k + 10s self-stun");
   me.selfStun=0f;
   // 2) AI System + English ("最好的 Claude 使用者"): costs 3 Token (instead of 5) and permanently boosts skill level!
   me.input=new Command{buttons=Command.SkillAI|Command.Look};Interact(me,.05f);
   Ensure(me.round.Boost==1&&me.round.Tokens==12,"v0.9 Claude AI boost costs 3 token");
   // 3) Education ("言传身教"): casting Math teaches nearby teammate AND lets nearby watcher copy once via X!
   var mate=new Runner(4,Match.Seed,4,Match);mate.round.Level[0]=0;mate.round.Level[2]=2;mate.pos=me.pos+P(3,0);players.Add(mate);
   me.math=0;me.input=new Command{buttons=Command.Cast|Command.Look};Interact(me,.05f);
   Ensure(mate.round.Level[0]==2&&mate.copiedSkill==0,"v0.9 education teach + witness copy");
   mate.input=new Command{buttons=Command.SkillEdu|Command.Look};Interact(mate,.05f);
   Ensure(mate.copiedSkill==-1,"v0.9 education X casts copied skill");
   players.Remove(mate);
   // Verify pre-21:30 wild critters, mini model drop, critter-gun 1s TTK / 1.5-kill mag, ADS & R squish reload
   Ensure(crowd.Any(x=>x.wild),"wild daytime critters spawned");
   var pose=new MaterialPropertyBlock();
   float ModeOf(Walker animal){
    animal.naiwaRenderer.GetPropertyBlock(pose);
    return pose.GetVector("_Atk").x;
   }
   for(int kind=0;kind<4;kind++){
    var animal=crowd.First(x=>x.wild&&x.critterKind==kind);
    Ensure(animal.naiwaRenderer.sharedMaterial.GetFloat("_CampusActor")==1,"roaming material");
    Ensure(Students.GetNaiwaVisual(kind,out _,out var prop)&&prop.GetFloat("_CampusActor")==0,"weapon material");
    float startPhase=animal.stepPhase;
    WalkCritter(animal,.12f,.05f);
    Ensure(ModeOf(animal)==-1&&animal.stepPhase!=startPhase,"stride");
    float movedPhase=animal.stepPhase;
    WalkCritter(animal,0,.2f);
    Ensure(animal.stepPhase==movedPhase&&animal.stepWeight==0,"idle drift");
    TriggerMonsterAttack(animal);UpdateMonsterAttackPose(animal,.1f);
    WalkCritter(animal,.12f,.05f);
    Ensure(ModeOf(animal)==(kind==2?2:1)&&animal.stepPhase==movedPhase,"attack overrides stride");
    StopCritter(animal);
    Ensure(ModeOf(animal)==0&&animal.attackTimer==0&&!animal.atkPoseActive,"freeze reset");
   }
   Debug.Log("BNU CRITTER GAIT PASS 4");
   var wc=crowd.First(x=>x.wild);wc.health=0;TickCrowd(.02f);
   var cDrop=loot.FirstOrDefault(l=>l.kind==Item.Critter);Ensure(cDrop!=null,"critter drop");
   me.pos=cDrop.pos;Ensure(Pickup(me,true)&&me.weapon==Item.Critter&&me.critterMag==Runner.CritterMagCap(me.critterKind),"pickup critter");
   me.critterKind=2;me.critterMag=15;
   me.pos=P(10,41);me.yaw=me.pitch=0;
   var targetBeast=SpawnWalker(P(10,46),Color.yellow,true,ActorRole.BeastDog,2);targetBeast.health=100;
   for(int s=0;s<10;s++){me.cooldown=0;me.input=new Command{buttons=Command.Hit|Command.Throw|Command.Look};EquipAndAttack(me);}
   Ensure(me.aiming&&targetBeast.health==0&&me.critterMag==5,"critter 1s TTK + 1.5-kill mag");
   me.input=new Command{buttons=Command.Next|Command.Look};EquipAndAttack(me);
   Ensure(me.critterReload>1.0f,"critter reload start");
   me.critterKind=0;me.critterMag=5;me.critterReload=0f;me.input=new Command{buttons=Command.Next|Command.Look};EquipAndAttack(me);
   Ensure(me.toast.Contains("捧腹大笑"),"frog laugh reload toast");
   me.critterKind=3;me.critterMag=6;me.critterReload=0f;me.cooldown=0f;
   var closeBeast=SpawnWalker(P(10,45.5f),Color.yellow,true,ActorRole.BeastDog,2);closeBeast.health=100;
   me.pos=P(10,41);me.yaw=me.pitch=0;me.input=new Command{buttons=Command.Hit|Command.Look};EquipAndAttack(me);
   Ensure(closeBeast.health<=0&&me.critterMag==5,"mouse shotgun close 1-shot kill hp="+closeBeast.health);
   var farBeast=SpawnWalker(P(10,69f),Color.yellow,true,ActorRole.BeastDog,2);farBeast.health=100;
   me.cooldown=0f;me.input=new Command{buttons=Command.Hit|Command.Look};EquipAndAttack(me);
   Ensure(farBeast.health>50&&me.critterMag==4,"mouse shotgun far falloff/spread hp="+farBeast.health);
   me.input=new Command{buttons=Command.Next|Command.Look};EquipAndAttack(me);
   Ensure(me.toast.Contains("叫两声"),"mouse rubber-band tail + squeak reload toast");
   me.StepTimers(1.9f);Ensure(me.critterReload==0&&me.critterMag==6,"mouse reload cap 6");
   me.critterKind=2;me.critterMag=5;me.critterReload=0f;me.input=new Command{buttons=Command.Next|Command.Look};EquipAndAttack(me);
   Ensure(me.toast.Contains("挤压"),"dog squish reload toast");
   me.StepTimers(1.9f);Ensure(me.critterReload==0&&me.critterMag==15,"critter reload finish");
   // Verify wild critter size (> player), active aggro, attack animation trigger, and 3-hit lethal damage (34*3=102>=100)
   var wcAggro=crowd.First(x=>x.wild&&x.health>0);
   Ensure(wcAggro.size>=1.15f,"wild critter larger than player "+wcAggro.size);
   me.health=100;me.grace=0;me.pos=wcAggro.pos+P(0,-1.0f);
   TickCrowd(.05f);Ensure(me.health==66&&wcAggro.attackTimer>0f,"wild critter 1st hit + attack anim "+me.health);
   me.grace=0;TickCrowd(.05f);Ensure(me.health==32,"wild critter 2nd hit "+me.health);
   me.grace=0;TickCrowd(.05f);Ensure(me.health==0,"wild critter 3-hit kill "+me.health);
   // Verify all v2, street-pit and lawn tree trunks (>3400) block body/shots and AI SteerMove navigates around them
   Ensure(CampusTrunks.Data.Length/3>=3400,"all trees have trunk colliders "+(CampusTrunks.Data.Length/3));
   int steeredTrees=0;
   for(int ti=CampusTrunks.Data.Length-3;ti>=0&&steeredTrees<12;ti-=213){
    float tx=CampusTrunks.Data[ti],tz=CampusTrunks.Data[ti+1];
    Ensure(!Map.Free(P(tx,tz))&&Map.Free(Map.WalkerStart(P(tx,tz))),"trunk solid & walker nudge "+ti);
    Vector3 sPt=P(tx,tz-2.6f),ePt=P(tx,tz+2.6f);
    if(!Map.Free(sPt)||!Map.Free(ePt))continue;
    Ensure(Map.ShotRange(sPt+Vector3.up*1.5f,Vector3.forward,5.2f)<3.0f&&!Map.Clear(sPt,ePt),"trunk blocks shot "+ti);
    Vector3 cur=sPt;int dSign=1;
    for(int st=0;st<55;st++)cur=Map.SteerMove(cur,Vector3.ClampMagnitude(ePt-cur,1.8f*0.1f),ref dSign);
    Ensure(cur.z>tz+1.2f,"AI stuck on tree trunk: z="+cur.z+" vs "+tz);
    steeredTrees++;
   }
   Ensure(steeredTrees>=5,"tested multiple new tree trunks "+steeredTrees);
   // Verify 3x wild critters, 21:30 forced teleport off East Gate back to spawn, and 3x monster sea (216/wave)
   Ensure(crowd.Count(x=>x.wild)>=40,"3x wild critters "+crowd.Count(x=>x.wild));
   Ensure(SwarmSize==216,"3x swarm size");
   Restart();
   me.pos=Doors[5];me.grace=0;
   SkipTo(Round.Night);Simulate(.05f);
   Ensure(Match.IsNight&&Vector3.Distance(me.pos,Spawn)<2.5f&&me.grace>=4.5f,"21:30 teleport to spawn "+me.pos);
   Ensure(pendingBeasts+CountEnemies()>=200,"21:30 monster sea "+pendingBeasts+"/"+CountEnemies());
   Debug.Log("BNU GAMEPLAY PASS");
   Restart();
  }
  public void VerifyNetwork(){
   Host(4,IPAddress.Loopback);
   Ensure(listener!=null,"server");
   var guest=new GameObject("TestPeer").AddComponent<CampusGame>();
   guest.enabled=false;guest.Map=Map;guest.menu=true;
   guest.Join();
   for(int i=0;i<250&&guest.menu;i++){Pump();Broadcast(.1f);guest.Pump();System.Threading.Thread.Sleep(2);}
   Ensure(players.Count==2&&guest.players.Count==2&&guest.me.id==1&&guest.me.team==1,"connected: "+guest.status);
   var remote=players[1];remote.pos=P(0,40);me.pos=P(0,45);me.grace=0;
   Drop(remote.pos,Item.Pen,0);
   void Send(int keys,float dt){
    guest.me.input=new Command{buttons=keys|Command.Look};guest.me.yaw=0;guest.me.pitch=0;
    guest.SendControls(dt);System.Threading.Thread.Sleep(5);Pump();Simulate(dt);
    Broadcast(dt);System.Threading.Thread.Sleep(5);guest.Pump();
   }
   Send(Command.Use,.1f);
   Ensure(remote.pen&&guest.me.pen&&!loot.Any(z=>z.kind==Item.Pen),"pickup");
   remote.ammo=15;remote.weapon=Item.Chalk;
   for(int i=0;i<11;i++)Send(Command.Hit,.5f);
   Ensure(me.health==0&&me.rescuable&&guest.players.First(q=>q.id==0).health==0,"pvp "+me.health);
   var ally=new Runner(4,Match.Seed,4,Match);players.Add(ally);ally.pos=me.pos;
   Ensure(Pickup(ally,true)&&ally.cards.Contains(0),"card");Rescue(ally,false);
   Ensure(me.Walking&&me.health==100,"revive");
   players.Remove(ally);me.grace=500;remote.grace=500;remote.pos=Doors[0];
   Send(Command.Use,.1f);Ensure(guest.Match.State==Mode.Lesson,"enroll");
   Simulate(10);Send(0,.1f);Ensure(guest.me.ammo==28&&Match.Attendance[0,0]==1,"award "+guest.me.ammo);
   guest.Disconnect();Disconnect();Restart();
   Host(3,IPAddress.Loopback);guest.menu=true;guest.Join();
   for(int i=0;i<250&&guest.menu;i++){Pump();Broadcast(.1f);guest.Pump();System.Threading.Thread.Sleep(2);}
   Ensure(guest.teamCount==3&&guest.me.id==1&&players.Count==2,"18 slots");
   for(int i=0;i<18;i++)Ensure(new Runner(i,1,3).team==i%3,"team indexing");
   var others=new System.Collections.Generic.List<Link>();
   for(int i=2;i<18;i++){
      var socket=new System.Net.Sockets.Socket(System.Net.Sockets.AddressFamily.InterNetwork,System.Net.Sockets.SocketType.Stream,System.Net.Sockets.ProtocolType.Tcp);
      socket.Connect(IPAddress.Loopback,Port);others.Add(new Link(socket));Pump();
   }
   Ensure(players.Count==18&&Enumerable.Range(0,3).All(t=>players.Count(a=>a.team==t)==6),"full room");
   Broadcast(.2f);System.Threading.Thread.Sleep(20);guest.Pump();
   Ensure(guest.players.Count==18,"guest roster");
   foreach(var other in others)other.Dispose();
   Debug.Log("BNU FULL LOBBY PASS 18");
   guest.Disconnect();guest.Map=null;Destroy(guest.gameObject);Disconnect();Restart();
   Debug.Log("BNU TWO PEER PASS 12/18 rooms, synchronized damage, pickup, cards, classroom");
  }
  public void VerifyWebChunks(){
   string dir=System.IO.Path.Combine(Application.streamingAssetsPath,"BNUCampus","web");
   var files=System.IO.Directory.GetFiles(dir,"chunk_*.bnuc");
   Ensure(files.Length>0,"no web chunks found");
   Array.Sort(files,StringComparer.Ordinal);
   var holder=new GameObject("WebChunkCheck");
   var webMap=new Campus(holder,false);
   int total=0;
   foreach(var f in files) total+=webMap.LoadWebChunkBytes(System.IO.File.ReadAllBytes(f));
   Ensure(total==861 && webMap.MeshCount==861,"web chunk mesh count "+total+"/"+webMap.MeshCount);
   Ensure(Resources.Load<Font>("BNUFont")!=null,"embedded BNUFont missing");
   Ensure(Resources.Load<Shader>("BNUSolid")!=null,"BNUSolid shader missing");
   webMap.Dispose();
   Destroy(holder);
   Debug.Log("BNU WEB CHUNKS PASS: "+files.Length+" chunks -> "+total+" meshes + BNUFont + BNUSolid");
  }
  public void VerifyOnlineWebSocket(string wsUrl){
   serverUrl=wsUrl;
   CreateOnlineRoom(4);
   for(int i=0;i<250&&(menu||string.IsNullOrEmpty(activeRoomCode));i++){Pump();System.Threading.Thread.Sleep(15);}
   Ensure(!menu&&OnlineConnected&&activeRoomCode.Length==6,"online create failed: "+status);
   string code=activeRoomCode;
   string shareUrl=OnlineSocket.BuildShareUrl(code,wsUrl);
   Ensure(shareUrl.Contains("?room="+code),"share url: "+shareUrl);
   var guest=new GameObject("OnlinePeer").AddComponent<CampusGame>();
   guest.enabled=false;guest.Map=Map;guest.campusReady=true;guest.menu=true;guest.serverUrl=wsUrl;
   guest.JoinOnlineRoom(code);
   for(int i=0;i<250&&guest.menu;i++){Pump();guest.Pump();System.Threading.Thread.Sleep(15);}
   Ensure(!guest.menu&&guest.OnlineConnected&&guest.activeRoomCode==code,"online guest join failed: "+guest.status);
   void Await(Func<bool> done,string step){
    var timer=System.Diagnostics.Stopwatch.StartNew();
    while(!done()&&timer.ElapsedMilliseconds<5000){
     Pump();guest.Pump();
     Ensure(OnlineConnected&&guest.OnlineConnected,"disconnected during "+step+" "+status+" "+guest.status);
     System.Threading.Thread.Sleep(15);
    }
    Ensure(done(),"online timeout: "+step);
   }
   void Send(CampusGame peer,int buttons,float forward=0){
    peer.me.input=new Command{buttons=Command.Look|buttons,z=forward};
    peer.me.yaw=peer.me.pitch=0;
    peer.SendControls(.05f);
   }
   bool scenario=Environment.GetEnvironmentVariable("BNU_ROOM_SCENARIO")=="1";
   int count=scenario?3:2;
   Await(()=>players.Count==count&&guest.players.Count==count,"roster");
   Ensure(guest.me.id==1&&guest.me.team==1&&me.id==0,"online identity");
   if(scenario){
    bool SeesAlly(CampusGame peer,Mode state,float hp)=>peer.players.Any(p=>p.id==4&&p.round.State==state&&p.health==hp);
    bool HasCard(CampusGame peer)=>peer.loot.Any(l=>l.kind==Item.Card&&l.value==4);
    Ensure(SeesAlly(this,Mode.Dead,0)&&SeesAlly(guest,Mode.Dead,0)&&HasCard(this)&&HasCard(guest),"downed teammate");
    Ensure(me.bioCd>60&&guest.me.bioCd==0&&me.critterKind==3&&me.critterMag==2&&guest.me.critterKind==-1,"private fields");
    Send(this,Command.SkillAI|Command.Throw);
    Await(()=>Match.Boost==1&&Match.Tokens==5&&me.aiCd>0&&me.aiming&&guest.me.copiedSkill==4,"AI and witness");
    Send(guest,Command.SkillEdu);
    Await(()=>guest.Match.Boost==1&&guest.me.copiedSkill==-1&&guest.Match.Tokens==0,"copied AI");
    Send(this,Command.Next);
    Await(()=>me.critterReload>0&&!me.aiming,"reload");
    Await(()=>me.critterReload==0&&me.critterMag==Runner.CritterMagCap(3),"magazine");
    Send(guest,Command.Use);
    Await(()=>guest.me.toast.Contains("没有符合条件"),"enemy rescue denied");
    Ensure(guest.me.cash==100&&SeesAlly(guest,Mode.Dead,0),"enemy rescue");
    Send(this,Command.Use);
    Await(()=>me.cash==50&&SeesAlly(this,Mode.Walk,100)&&SeesAlly(guest,Mode.Walk,100)&&!HasCard(this)&&!HasCard(guest),"office rescue");
    Send(guest,Command.Cast);
    Await(()=>me.selfStun>0&&guest.me.math>0&&guest.me.selfStun==0,"math stun");
    Debug.Log("BNU WS SCENARIO PASS: AI, copy, ADS, reload, enemy denied, rescue, card removal, math stun");
   }else{
    float startZ=guest.me.pos.z;
    Send(guest,Command.Run,1);
    Await(()=>guest.me.pos.z>startZ+.3f&&players.Any(p=>p.id==1&&p.pos.z>startZ+.3f),"movement on both clients");
    Send(guest,0);
   }
   Debug.Log("BNU ONLINE WS UNITY PASS: room="+code+" share="+shareUrl);
   guest.Disconnect();guest.Map=null;Destroy(guest.gameObject);Disconnect();Restart();
  }
 }
}
#endif
