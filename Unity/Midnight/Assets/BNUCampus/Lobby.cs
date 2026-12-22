using UnityEngine;
namespace Bnu {
 public sealed partial class CampusGame {
    GameObject subject;
    RigJoints portrait;
    ActorRole portraitRole;
    Camera lens;
    RenderTexture film;
    Texture2D dusk,shade,contact;
    Font lettering;
    GUIStyle mast;
    int uniform;
    float turn;
    static readonly ActorRole[] cast={ActorRole.Player,ActorRole.PlayerAlly,ActorRole.PlayerEnemy,ActorRole.Monitor,ActorRole.Student,ActorRole.Assistant,ActorRole.Teacher,ActorRole.Beast,ActorRole.BeastPink,ActorRole.BeastDog,ActorRole.BeastMouse};
    static readonly string[] castLabel={"玩家","队友","对手","班委","学生","助教","班主任","奶蛙 · 黄","奶蛙 · 粉","奶狗","奶鼠"};
    void CleanStudio(){
        CleanShowcase();
        if(shade)Destroy(shade);if(contact)Destroy(contact);
        if(miniTex){miniTex.Release();Destroy(miniTex);}
        if(miniCam)Destroy(miniCam.gameObject);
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
        Map.View.transform.SetPositionAndRotation(new Vector3(-13,1.48f,37),Quaternion.Euler(-7,3,0));
        lens.enabled=true;
        // The lobby mascot is independent of the selected campus guide entry.
        var curRole=page==3 ? cast[uniform] : ActorRole.Beast;
        if(subject && portraitRole!=curRole){
            Destroy(subject);
            subject=null;
            turn=0;
        }
        if(!subject){
            subject=new GameObject("Uniform");subject.layer=30;
            portraitRole=curRole;
            portrait=Students.Make(subject.transform,curRole);
            subject.transform.position=Vector3.up*500;
        }
        float t=Time.unscaledTime;
        if(Input.GetMouseButton(0)&&Input.mousePosition.x>Screen.width*.52f&&Input.mousePosition.x<Screen.width*.87f)
            turn-=Input.GetAxisRaw("Mouse X")*3f;
        subject.transform.rotation=Quaternion.Euler(0,166+turn+Mathf.Sin(t*.65f)*6,0);
        if(curRole==ActorRole.Beast||curRole==ActorRole.BeastPink||curRole==ActorRole.BeastDog||curRole==ActorRole.BeastMouse){
            subject.transform.localScale=Vector3.one*.88f;
            portrait.torso.localPosition=Vector3.up*(.82f+.08f*Mathf.Abs(Mathf.Sin(t*3)));
            portrait.head.localRotation=Quaternion.Euler(2,8,4*Mathf.Sin(t*2));
            return;
        }
        portrait.torso.localPosition=new Vector3(0,.89f+.009f*Mathf.Sin(t*2),0);
        portrait.head.localRotation=Quaternion.Euler(1+2*Mathf.Sin(t),7+Mathf.Sin(t*.7f)*4,-2);
        portrait.leftArm.localRotation=Quaternion.Euler(-5+2*Mathf.Sin(t*2),0,-19);
        portrait.rightArm.localRotation=Quaternion.Euler(10,0,16);
        portrait.elbowL.localRotation=Quaternion.Euler(-13,0,0);
        portrait.elbowR.localRotation=Quaternion.Euler(-13,0,0);
        portrait.leftLeg.localRotation=Quaternion.Euler(-2,0,-17);
        portrait.rightLeg.localRotation=Quaternion.Euler(2,0,15);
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
        if(mast==null){
            lettering=Resources.Load<Font>("MidnightTitle");
            mast=new GUIStyle(text){font=lettering?lettering:font,fontSize=88,alignment=TextAnchor.MiddleLeft};
        }
        mast.normal.textColor=new Color(0,0,0,.45f);
        GUI.Label(new Rect(x-4,y+3,480,125),"午夜之前",mast);
        mast.normal.textColor=Paper;
        GUI.Label(new Rect(x-6,y,480,125),"午夜之前",mast);
    }
    // Single channel falloff for the menu vignette and the shadow under the student.
    Texture2D Feather(bool radial){
        var t=new Texture2D(128,radial?64:1,TextureFormat.RGBA32,false);
        t.wrapMode=TextureWrapMode.Clamp;
        for(int y=0;y<t.height;y++)for(int x=0;x<128;x++){
            float u=x/127f,v=y/63f;
            float a=radial?Mathf.Clamp01(1-4*((u-.5f)*(u-.5f)+(v-.5f)*(v-.5f))):1-Mathf.SmoothStep(0,1,u);
            t.SetPixel(x,y,new Color(.002f,.004f,.011f,radial?a*a*.89f:a*.97f));
        }
        t.Apply(false,true);return t;
    }
    int page,matchMode,selected;
    bool MenuLine(float x,float y,int n,string title){
        Rect area=new Rect(x-30,y,256,54);
        var e=Event.current;
        if(e.type==EventType.MouseMove||e.type==EventType.MouseDown||e.delta.sqrMagnitude>0)
            if(area.Contains(e.mousePosition))selected=n;
        bool focus=n==selected;
        if(focus){
            float dx=3*Mathf.Sin(Time.unscaledTime*3);
            Box(x-26+dx,y+25,13,2,Gold);
            for(int i=0;i<6;i++) Box(x-19+dx+i,y+20+i,1,12-i*2,Gold);
        }
        ShadowLabel(x,y+7,247,title,24,focus?Gold:White);
        return GUI.Button(area,GUIContent.none,GUIStyle.none);
    }
    void OpenMenuPage(int n){
        page=n;ipFocus=false;status="";GUI.FocusControl(null);
    }
    void LobbyKeys(){
        if(joining||IsRemoteClient)return;
        if(Input.GetKeyDown(KeyCode.Escape)&&page!=0){if(page==3&&uniform!=0)Switch(-uniform);if(page==5){ClearShowcaseObjects();Lighting();}page=0;ipFocus=false;status="";return;}
        if(page==0){
            if(Input.GetKeyDown(KeyCode.DownArrow))selected=(selected+1)%3;
            if(Input.GetKeyDown(KeyCode.UpArrow))selected=(selected+2)%3;
        }
        if(!Input.GetKeyDown(KeyCode.Return))return;
        if(page==0){
            if(selected==0)EnterSinglePlayer();else{page=selected;status="";}
        }else if(page==1||page==2)ConnectFromLobby();
    }
    void ConnectFromLobby(){
        int teams=page==2?0:matchMode==0?4:3;
        if(netTab==0){if(teams==0)JoinOnlineRoom(roomCodeInput);else CreateOnlineRoom(teams);}
#if UNITY_WEBGL && !UNITY_EDITOR
        else StartDirect(teams);
#else
        else if(teams==0)Join();else Host(teams);
#endif
    }
    void Lobby(float h){
        if(page==5){DrawShowcasePage(h);return;}
        float y=h*.5f-360,x=width*.107f,mid=width*.692f;
        if(!shade){shade=Feather(false);contact=Feather(true);}
        GUI.DrawTexture(new Rect(0,0,width*.68f,h),shade);
        float size=page==3?596:543;
        float foot=y+641;
        GUI.DrawTexture(new Rect(mid-166,foot-30,332,60),contact);
        if(film)GUI.DrawTexture(new Rect(mid-size*.2865f,foot-size*.95f,size*.573f,size),film);
        if(page==0){
            TitleBlock(x-10,y+142);
            if(MenuLine(x,y+313,0,"单人游戏"))EnterSinglePlayer();
            if(MenuLine(x,y+371,1,"创建房间"))OpenMenuPage(1);
            if(MenuLine(x,y+429,2,"加入房间"))OpenMenuPage(2);
            if(Tap(x-10,y+620,90,36,"角色图鉴",Color.clear,Fog,14))OpenMenuPage(3);
            if(Tap(x+88,y+620,90,36,"操作说明",Color.clear,Fog,14))OpenMenuPage(4);
            if(Tap(x+186,y+620,130,36,"动画展示 · 测试",Color.clear,Gold,14)){OpenMenuPage(5);RebuildShowcaseSubject();}
            if(status!="")ShadowLabel(x,y+515,455,status,14,Gold);
            return;
        }
        if(Tap(x-10,y+96,92,42,"<  返回",Color.clear,White,17)){
            if(joining)BackToMenu("已取消连接");
            if(page==3&&uniform!=0)Switch(-uniform);
            OpenMenuPage(0);return;
        }
        if(page==3){
            Label(x,y+276,386,castLabel[uniform],32,White);
            if(Tap(x,y+365,58,42,"<",Color.clear,White,23))Switch(-1);
            Label(x+62,y+370,90,(uniform+1)+" / "+cast.Length,16,Fog,true);
            if(Tap(x+156,y+365,58,42,">",Color.clear,White,23))Switch(1);
            return;
        }
        if(page==4){
            string[] keys={"WASD    移动          Shift    冲刺       Space    跳跃","E     听课、拾取、救人或撤离","F     骑车或下车，AD 转向，鼠标环顾","Tab     课表与技能        M     缩放校园大地图","1 2 3 4   切换装备      R   换弹/换书     C   喝咖啡","左键   攻击/连射/抛粉笔   右键   小怪瞄准/投书","Q Z X V G T     释放六门课程技能","F9    复制邀请        F10    退出房间"};
            for(int i=0;i<keys.Length;i++)ShadowLabel(x,y+174+42*i,436,keys[i],17,White);
            Label(x,y+529,405,"视角灵敏度    "+mouseSens.ToString("0.00"),15,Fog);
            mouseSens=GUI.HorizontalSlider(new Rect(x,y+572,308,20),mouseSens,.35f,2.4f);return;
        }
        bool create=page==1,lan=false;
#if UNITY_WEBGL && !UNITY_EDITOR
        const string secondary="好友直连";
#else
        const string secondary="局域网";lan=netTab==1;
#endif
        GUI.enabled=!joining&&!IsRemoteClient;
        Label(x,y+160,335,create?"创建房间":"加入房间",32,White);
        for(int i=0;i<2;i++){
            int tab=1-i;
            if(Tap(x+i*154,y+230,150,39,tab==1?secondary:"房间服务器",Color.clear,netTab==tab?Gold:Fog,16)){
                netTab=tab;status="";roomCodeInput="";GUI.FocusControl(null);
            }
            Box(x+i*154,y+269,150,2,netTab==tab?Gold:BorderCol);
        }
        if(create){
            for(int i=0;i<2;i++)
                if(Tap(x+i*154,y+315,150,46,i==0?"3 v 3 v 3 v 3":"6 v 6 v 6",matchMode==i?Paper:Ink,matchMode==i?Ocean:Fog,17))matchMode=i;
        }else{
            Label(x,y+292,330,lan?"房主 IPv4 地址":"输入好友房间号",14,Fog);
            GUI.SetNextControlName("code");
            if(lan)address=GUI.TextField(new Rect(x,y+324,304,42),address,24,fieldStyle);
            else roomCodeInput=GUI.TextField(new Rect(x,y+324,304,42),roomCodeInput,12,fieldStyle).ToUpperInvariant();
        }
        if(netTab==0){
            Label(x,y+379,334,"服务器地址",14,Fog);
            GUI.SetNextControlName("server");
            serverUrl=GUI.TextField(new Rect(x,y+407,304,40),serverUrl,160,fieldStyle);
        }else Label(x,y+396,417,lan?"连接相同网络后加入。":"PeerJS 协助建立直连，房主需保持在线。",14,Fog);
        ipFocus=GUI.GetNameOfFocusedControl()=="code"||GUI.GetNameOfFocusedControl()=="server";
        if(Tap(x,y+472,304,52,create?"创建房间":"加入房间",Gold,Ocean,20))ConnectFromLobby();
        GUI.enabled=true;
        if(status!="")ShadowLabel(x,y+543,490,status,15,Gold);
        if(joining&&Tap(x,y+591,106,35,"取消",Ink,White))BackToMenu("已取消连接");
    }
    void Switch(int d){uniform=(uniform+d+cast.Length)%cast.Length;turn=0;}
 }
}
