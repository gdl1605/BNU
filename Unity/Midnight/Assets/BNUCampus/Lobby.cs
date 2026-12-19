using UnityEngine;
namespace Bnu {
 public sealed partial class CampusGame {
    GameObject subject;
    RigJoints portrait;
    Camera lens;
    RenderTexture film;
    Texture2D dusk;
    int uniform;
    float turn;
    static readonly ActorRole[] cast={ActorRole.PlayerAlly,ActorRole.PlayerEnemy,ActorRole.Monitor,ActorRole.Student,ActorRole.Assistant,ActorRole.Teacher,ActorRole.Beast};
    static readonly string[] castLabel={"玩家  ·  同队","玩家  ·  对手","班委","学生","助教","班主任","灯鼓蛙"};
    void CleanStudio(){
        if(film){film.Release();Destroy(film);}
        if(lens)Destroy(lens.gameObject);
        if(subject)Destroy(subject);
    }
    void StudioFrame(bool visible){
        if(!visible){if(lens)lens.enabled=false;return;}
        if(!lens){
            film=new RenderTexture(660,1152,24,RenderTextureFormat.ARGB32);
            lens=new GameObject("Portrait").AddComponent<Camera>();
            lens.targetTexture=film;lens.clearFlags=CameraClearFlags.SolidColor;
            lens.backgroundColor=Color.clear;lens.cullingMask=1<<30;
            lens.orthographic=true;lens.orthographicSize=1.04f;lens.farClipPlane=8;
            lens.transform.position=new Vector3(0,501,-4);
        }
        Map.View.transform.SetPositionAndRotation(new Vector3(-24,1.62f,47),Quaternion.Euler(-9,12,0));
        lens.enabled=true;
        if(!subject){
            subject=new GameObject("Uniform");subject.layer=30;
            portrait=Students.Make(subject.transform,cast[uniform]);
            subject.transform.position=Vector3.up*500;
        }
        float t=Time.unscaledTime;
        if(Input.GetMouseButton(0)&&Input.mousePosition.x>Screen.width*.31f&&Input.mousePosition.x<Screen.width*.61f)
            turn-=Input.GetAxisRaw("Mouse X")*3f;
        subject.transform.rotation=Quaternion.Euler(0,157+turn+Mathf.Sin(t*.65f)*6,0);
        if(cast[uniform]==ActorRole.Beast){
            subject.transform.localScale=Vector3.one*.79f;
            portrait.torso.localPosition=Vector3.up*(.97f+.17f*Mathf.Abs(Mathf.Sin(t*3)));
            portrait.head.localRotation=Quaternion.Euler(3,9,5*Mathf.Sin(t*2));
            return;
        }
        portrait.torso.localPosition=new Vector3(0,.89f+.009f*Mathf.Sin(t*2),0);
        portrait.head.localRotation=Quaternion.Euler(1+2*Mathf.Sin(t),12+Mathf.Sin(t*.7f)*5,-4);
        portrait.leftArm.localRotation=Quaternion.Euler(-6,0,-10);
        portrait.rightArm.localRotation=Quaternion.Euler(9,0,9);
        portrait.elbowL.localRotation=Quaternion.Euler(-29,0,0);
        portrait.elbowR.localRotation=Quaternion.Euler(-13,0,0);
        portrait.leftLeg.localRotation=Quaternion.Euler(-9,0,-4);
        portrait.rightLeg.localRotation=Quaternion.Euler(8,0,5);
    }
    static readonly Color Paper=new Color(.995f,.953f,.846f),Coral=new Color(1f,.47f,.30f),Ocean=new Color(.036f,.075f,.14f,1);
    bool Tap(float x,float y,float w,float h,string label,Color bg,Color fg,int size=16){
        var r=new Rect(x,y,w,h);
        bool hot=GUI.enabled&&r.Contains(Event.current.mousePosition);
        Box(x,y,w,h,hot?Color.Lerp(bg,Color.white,.18f):bg);
        if(hot)Box(x,y+h-3,w,3,Gold);
        Label(x,y+(h-size-10)/2,w,label,size,GUI.enabled?fg:Color.Lerp(bg,fg,.45f),true);
        return GUI.Button(r,GUIContent.none,GUIStyle.none);
    }
    void Evening(float h){
        if(!dusk)dusk=Resources.Load<Texture2D>("Dusk");
        if(dusk)GUI.DrawTexture(new Rect(0,0,width,h),dusk,ScaleMode.StretchToFill);
        else Box(0,0,width,h,Ocean);
    }
    void TitleBlock(float x,float y){
        Box(x,y,34,3,Coral);
        Label(x+45,y-12,300,"B N U     /     H A I D I A N",14,Paper);
        Label(x-5,y+18,405,"午夜之前",78,Paper);
        Label(x+1,y+119,396,"B E F O R E    M I D N I G H T",16,Gold);
    }
    int page,matchMode;
    void Lobby(float h){
        float y=(h-720)*.5f,mid=width*.483f;
        Color steel=new Color(.012f,.015f,.019f,.94f),charcoal=new Color(.024f,.028f,.034f,.93f);
        Color amber=new Color(1f,.51f,.019f),black=new Color(.006f,.008f,.011f);
        Box(0,0,width,h,new Color(.003f,.007f,.013f,.19f));
        for(int i=0;i<56;i++){
            float a=i/56f;
            Box(i*width*.007f,0,width*.007f+.5f,h,new Color(0,0,0,(1-a)*(1-a)*.62f));
            Box(0,h-i*4-4,width,4,new Color(.001f,.002f,.003f,(1-a)*(1-a)*.92f));
        }
        Box(0,0,width,69,steel);
        Box(28,17,6,34,amber);
        Label(45,15,184,"午夜之前",26,White);
        string[] tabs={"开始游戏","角色图鉴","玩法说明"};
        for(int i=0;i<3;i++){
            float x=212+i*132;
            if(Tap(x,0,130,68,tabs[i],page==i?charcoal:Color.clear,page==i?amber:Fog,17))page=i;
            if(page==i)Box(x+20,65,90,3,amber);
        }
        RightLabel(width-346,20,308,"B N U     /     NIGHT   SHIFT       06",14,Fog);
        float top=y+129;
        Label(38,top,350,"B E I J I N G    /    18 : 00",14,amber);
        Label(34,top+34,360,"海淀校园",43,White);
        Box(38,top+110,52,3,amber);
        Label(38,top+132,355,"第一人称    /    撤离    /    20 分钟",16,White);
        Label(38,top+193,336,"18:00     晚课开始",16,Paper);
        Label(38,top+232,336,"21:30     怪群出没   ·   东门开放",16,Paper);
        Label(38,top+271,336,"24:00     封校",16,Paper);
        float size=page==1?633:560;
        if(film)GUI.DrawTexture(new Rect(mid-size*.2865f,y+67,size*.573f,size),film);
        float cy=y+(page==1?667:615);
        if(Tap(mid-112,cy,37,32,"<",steel,Paper))Switch(-1);
        Box(mid-72,cy,144,32,steel);
        Label(mid-72,cy+3,144,castLabel[uniform],14,White,true);
        if(Tap(mid+75,cy,37,32,">",steel,Paper))Switch(1);
        if(page!=1)Label(mid-160,cy+37,320,"拖动旋转   /   "+(uniform+1).ToString("00")+"   —   07",12,Fog,true);
        float rx=width-376,X=rx+20,Y=y+166;
        Box(rx,Y,344,386,steel);
        Box(rx,Y,4,44,amber);
        if(page==2){
            Label(X,Y+5,302,"操作指南",20,White);
            string[] rules={"WASD   移动      Shift   冲刺","E   听课、拾取、救人或撤离","F   骑车或下车     鼠标转向","Tab   查看课表与技能","1 / 2 / 3   切换武器      C   喝咖啡","左键   攻击     右键   投书","Q   数学分析      R   图书馆换书","F9   复制邀请      F10   退出房间"};
            for(int i=0;i<rules.Length;i++)Label(X,Y+55+i*39,307,rules[i],15,Paper);
        }else if(page==1){
            Label(X,Y+5,302,"校园档案   /   "+castLabel[uniform],19,White);
            string[] roles={"青色队标，友军免伤","红色队标，注意保持距离","巡逻路口与教学楼","下课时留下课表和签字笔","被抓后强制听课 30 秒","被抓后强制听课 60 秒","夜间守卫，避开贴身攻击"};
            Label(X,Y+79,303,roles[uniform],16,Paper);
            Label(X,Y+122,311,"仅预览外观，身份由对局分配。",14,Fog);
            if(Tap(X,Y+295,304,52,"返回大厅",charcoal,White))page=0;
        }else{
            Label(X,Y+6,302,"组队联机",19,White);
            GUI.enabled=!joining&&!IsRemoteClient;
            bool lan=false;
#if UNITY_WEBGL && !UNITY_EDITOR
            string secondary="好友直连";
#else
            string secondary="局域网";lan=netTab==1;
#endif
            for(int i=0;i<2;i++){
                int tab=1-i;
                if(Tap(X+i*154,Y+58,150,39,tab==1?secondary:"房间服务器",netTab==tab?Paper:charcoal,netTab==tab?black:Fog,15)){
                    netTab=tab;status="";roomCodeInput="";GUI.FocusControl(null);
                }
            }
            Label(X,Y+117,300,lan?"房主 IPv4 地址":"输入好友房间号",14,Fog);
            Box(X,Y+152,198,41,black);Frame(X,Y+152,198,41,BorderCol);
            GUI.SetNextControlName("code");
            if(lan)address=GUI.TextField(new Rect(X,Y+152,198,41),address,24,fieldStyle);
            else roomCodeInput=GUI.TextField(new Rect(X,Y+152,198,41),roomCodeInput,12,fieldStyle).ToUpperInvariant();
            if(Tap(X+203,Y+152,101,41,"加入房间",charcoal,White,15)){
                if(netTab==0)JoinOnlineRoom(roomCodeInput);
#if UNITY_WEBGL && !UNITY_EDITOR
                else StartDirect(0);
#else
                else Join();
#endif
            }
            if(netTab==0){
                Label(X,Y+210,309,OnlineSocket.IsOnlineEnabled()?"服务器地址":"请输入服务器地址，或切换好友直连",13,Fog);
                GUI.SetNextControlName("server");
                serverUrl=GUI.TextField(new Rect(X,Y+240,304,32),serverUrl,160,fieldStyle);
            }else{
                Label(X,Y+215,312,lan?"连接相同网络后加入。":"PeerJS 协助建立直连，房主需保持在线。",13,Fog);
                Label(X,Y+249,312,lan?"TCP   /   27461":"F9 复制邀请链接，部分网络无法直连。",13,Fog);
            }
            ipFocus=GUI.GetNameOfFocusedControl()=="code"||GUI.GetNameOfFocusedControl()=="server";
            if(status!="")Label(X,Y+287,joining?210:307,status,13,Gold);
            if(Tap(X,Y+325,304,40,"单人进入校园    /    Enter",charcoal,Paper,15))EnterSinglePlayer();
            GUI.enabled=true;
            if(joining&&Tap(X+219,Y+282,85,32,"取消",Coral,Ocean,14))BackToMenu("已取消连接");
        }
        GUI.enabled=!joining&&!IsRemoteClient;
        for(int i=0;i<2;i++){
            float left=37+i*151;
            if(Tap(left,y+521,148,42,i==0?"3 v 3 v 3 v 3":"6 v 6 v 6",matchMode==i?Paper:steel,matchMode==i?black:White,16))matchMode=i;
        }
        if(Tap(37,y+572,299,75,"创建房间",amber,black,28)){
            page=0;
            int teams=matchMode==0?4:3;
            if(netTab==0)CreateOnlineRoom(teams);
#if UNITY_WEBGL && !UNITY_EDITOR
            else StartDirect(teams);
#else
            else Host(teams);
#endif
        }
        GUI.enabled=true;
        Label(38,y+657,328,matchMode==0?"12 人    /    4 支队伍":"18 人    /    3 支队伍",14,Paper);
        Label(X,y+624,265,"视角灵敏度    "+mouseSens.ToString("0.00"),14,Fog);
        mouseSens=GUI.HorizontalSlider(new Rect(X,y+660,304,19),mouseSens,.35f,2.4f);
    }
    void Switch(int d){uniform=(uniform+d+cast.Length)%cast.Length;turn=0;if(subject)Destroy(subject);}
 }
}
