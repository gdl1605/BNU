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
    static readonly ActorRole[] cast={ActorRole.PlayerAlly,ActorRole.PlayerEnemy,ActorRole.Monitor,ActorRole.Student,ActorRole.Assistant,ActorRole.Teacher,ActorRole.Warden};
    static readonly string[] castLabel={"玩家  ·  同队","玩家  ·  对手","班委","学生","助教","班主任","楼管"};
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
    void Lobby(float h){
        Evening(h);
        float offset=(h-720)*.5f;
        float x=width*.055f,y=offset+96;
        TitleBlock(x,y);
        float mid=width*.47f;
        for(int j=0;j<12;j++){
            float r=96*Mathf.Sqrt(1-j*j/144f);
            Box(mid-r,offset+603+j,r*2,1,new Color(0,0,.02f,.29f));
            Box(mid-r,offset+602-j,r*2,1,new Color(0,0,.02f,.29f));
        }
        if(film)GUI.DrawTexture(new Rect(mid-158,offset+80,316,552),film);
        if(Tap(mid-99,offset+627,34,32,"<",Ocean,Paper))Switch(-1);
        Box(mid-63,offset+627,126,32,Ocean);
        Label(mid-63,offset+630,126,castLabel[uniform],14,Paper,true);
        if(Tap(mid+65,offset+627,34,32,">",Ocean,Paper))Switch(1);
        Label(mid-140,offset+665,280,"角色图鉴   /   拖动旋转",12,Fog,true);
        Box(x,offset+519,3,78,Coral);
        Label(x+18,offset+512,345,"21:30    东门开放",23,Paper);
        Label(x+18,offset+554,346,"白天听课，夜里避开怪群。",16,White);
        Label(x+18,offset+580,346,"赶在午夜封校前撤离。",16,White);
        Label(x,offset+661,360,"40 MIN     /     08:00  —  24:00",13,Gold);
        float rx=width-418,ry=offset+64;
        Box(rx+6,ry+8,364,588,new Color(.02f,.04f,.09f,.38f));
        Box(rx,ry,364,588,new Color(.012f,.025f,.062f,.982f));
        Box(rx,ry,364,4,Coral);
        float X=rx+26;
        Label(X,ry+20,230,"校园通行证",26,Paper);
        RightLabel(X+162,ry+30,150,"BNU   /   01",13,Gold);
        GUI.enabled=!joining&&!IsRemoteClient;
#if UNITY_WEBGL && !UNITY_EDITOR
        string secondary="好友直连";
#else
        string secondary="局域网";
#endif
        for(int i=0;i<2;i++){
            float xx=X+i*157;
            if(Tap(xx,ry+81,155,37,i==0?"房间服务器":secondary,netTab==i?Paper:Ocean,netTab==i?Ocean:Fog,15)){
                netTab=i;status="";roomCodeInput="";GUI.FocusControl(null);
            }
        }
        Label(X,ry+137,311,"创建房间",14,Fog);
        for(int i=0;i<2;i++){
            float xx=X+i*161;
            if(Tap(xx,ry+170,151,60,i==0?"3 v 3 v 3 v 3":"6 v 6 v 6",i==0?Coral:Gold,Ocean,18)){
                int teams=i==0?4:3;
                if(netTab==0)CreateOnlineRoom(teams);
#if UNITY_WEBGL && !UNITY_EDITOR
                else StartDirect(teams);
#else
                else Host(teams);
#endif
            }
            Label(xx,ry+234,151,i==0?"12 人   /   四队":"18 人   /   三队",12,Fog,true);
        }
        bool lan=false;
#if !UNITY_WEBGL || UNITY_EDITOR
        lan=netTab==1;
#endif
        Label(X,ry+277,312,lan?"房主 IPv4 地址":"输入好友房间号",14,Paper);
        GUI.SetNextControlName("code");
        if(lan)address=GUI.TextField(new Rect(X,ry+311,184,41),address,24,fieldStyle);
        else roomCodeInput=GUI.TextField(new Rect(X,ry+311,184,41),roomCodeInput,12,fieldStyle).ToUpperInvariant();
        if(Tap(X+190,ry+311,122,41,"加入房间",PubgTeal,Ocean,15)){
            if(netTab==0)JoinOnlineRoom(roomCodeInput);
#if UNITY_WEBGL && !UNITY_EDITOR
            else StartDirect(0);
#else
            else Join();
#endif
        }
        if(netTab==0){
            Label(X,ry+365,312,OnlineSocket.IsOnlineEnabled()?"服务器地址":"请输入服务器地址，或切换好友直连",12,Fog);
            GUI.SetNextControlName("server");
            serverUrl=GUI.TextField(new Rect(X,ry+392,312,34),serverUrl,160,fieldStyle);
        }else{
            Label(X,ry+370,316,lan?"连接相同网络后加入。":"PeerJS 仅协助建立直连，房主需保持在线。",13,Fog);
            Label(X,ry+397,316,lan?"TCP   /   27461":"部分网络无法直连，可切换房间服务器。",13,Fog);
        }
        ipFocus=GUI.GetNameOfFocusedControl()=="code"||GUI.GetNameOfFocusedControl()=="server";
        if(status!="")Label(X,ry+438,joining?218:315,status,13,Gold);
        if(Tap(X,ry+489,312,45,"单人进入校园    /    Enter",Ocean,Paper,16))EnterSinglePlayer();
        GUI.enabled=true;
        if(joining&&Tap(X+222,ry+432,90,32,"取消",Coral,Ocean,14))BackToMenu("已取消连接");
        Label(X,ry+548,312,"视角灵敏度",12,Fog);
        mouseSens=GUI.HorizontalSlider(new Rect(X+95,ry+552,217,20),mouseSens,.35f,2.4f);
    }
    void Switch(int d){uniform=(uniform+d+cast.Length)%cast.Length;turn=0;if(subject)Destroy(subject);}
 }
}
