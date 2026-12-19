using UnityEngine;

namespace Jingshi
{
    public sealed partial class RivalActor
    {
        Transform peerBladeUpper;
        MeshRenderer peerGunRenderer;

        // Upper's original rifle stays allocated. Knife geometry is generated once per actor.
        public void PeerBlade(bool active,float cut)
        {
            if(!upper)return;
            if(!peerGunRenderer)peerGunRenderer=upper.GetComponent<MeshRenderer>();
            if(peerGunRenderer)peerGunRenderer.enabled=!active;
            if(active && !peerBladeUpper)
            {
                peerBladeUpper=Joint(upper,"对手战术刀与手臂",Vector3.zero);
                Rig().PeerBladeUpper(peerBladeUpper,heavy);
                foreach(var node in peerBladeUpper.GetComponentsInChildren<Transform>())node.gameObject.layer=upper.gameObject.layer;
            }
            if(!peerBladeUpper)return;
            if(peerBladeUpper.gameObject.activeSelf!=active)peerBladeUpper.gameObject.SetActive(active);
            float t=active && cut>0?Mathf.Sin(Mathf.Clamp01(cut)*Mathf.PI):0;
            // PeerDetails supplies the shoulder swing. This small follow-through adds wrist intent.
            peerBladeUpper.localPosition=new Vector3(-t*.018f,-t*.012f,t*.045f);
            peerBladeUpper.localRotation=Quaternion.Euler(-t*8,t*7,-t*5);
        }
    }

    public sealed partial class OperatorRig
    {
        public void PeerBladeUpper(Transform root,bool heavy)
        {
            var uniform=Paint(heavy?"#39423e":"#40483e",.08f);
            var trim=Paint("#8f694a",.14f);
            var leather=Paint("#313a34",.08f);
            var stitch=Paint("#858e7c",.09f);
            var pad=Paint("#35464a",.29f);
            var wrist=new Vector3(.245f,-.122f,.295f);
            var grip=new Vector3(.205f,-.045f,.385f);
            RivalSleeve(new Vector3(.205f,0,0),new Vector3(.325f,-.213f,.095f),wrist,uniform,trim,heavy);
            var leftWrist=new Vector3(-.14f,-.075f,.349f);
            RivalSleeve(new Vector3(-.205f,0,0),new Vector3(-.297f,-.204f,.126f),leftWrist,uniform,trim,heavy);
            // Transform the actual first-person blade and grip into the rival's right fist.
            var bladeTurn=Quaternion.FromToRotation(bladeAxis,new Vector3(.08f,.87f,.49f).normalized);
            var oldGrip=BladePoint(0,-.1f);
            Vector3 Point(float x,float y,float depth=0) => grip+bladeTurn*((BladePoint(x,y,depth)-oldGrip)*.65f);
            int first=vertices.Count;
            BladePanel();
            KnifeHandle(new Operator {color="#c27646"});
            for(int i=first;i<vertices.Count;i++)vertices[i]=grip+bladeTurn*((vertices[i]-oldGrip)*.65f);
            // The palm is a continuous extension of the sleeve, enclosing the hilt.
            Shell(wrist,grip,.091f,.081f,leather,.9f,20);
            Shell(grip+new Vector3(.014f,-.029f,-.034f),grip+new Vector3(.006f,.031f,-.009f),.074f,.068f,leather,1.05f,20);
            for(int digit=0;digit<4;digit++)
            {
                float y=-.046f-digit*.031f;
                var a=Point(-.028f,y,-.042f);
                var b=Point(.023f,y+.002f,-.049f);
                var c=Point(.044f,y+.005f,-.012f);
                var d=Point(.02f,y+.006f,.033f);
                Shell(a,b,.022f,.023f,leather,.97f,16);
                Shell(b,c,.02f,.021f,rubber,.92f,16);
                Shell(c,d,.018f,.019f,leather,.85f,14);
                Shell(a+Vector3.back*.008f,b+Vector3.back*.007f,.016f,.01f,pad,.9f,12);
                for(int seam=0;seam<3;seam++)
                {
                    var p=Vector3.Lerp(a,b,.2f+seam*.25f)+Vector3.back*.012f;
                    Shell(p,p+Vector3.up*.0025f,.0014f,.0014f,stitch,1,6);
                }
            }
            Shell(Point(-.05f,-.135f,-.012f),Point(-.059f,-.075f,-.045f),.031f,.031f,leather,.91f,16);
            Shell(Point(-.059f,-.075f,-.045f),Point(-.008f,-.041f,-.057f),.026f,.027f,rubber,.85f,16);
            // Open left palm guards the chest, fingers curled toward the opponent.
            var palm=new Vector3(-.12f,-.018f,.405f);
            Shell(leftWrist,palm,.087f,.076f,leather,.96f,20);
            Shell(palm,palm+new Vector3(.005f,.039f,.022f),.082f,.071f,leather,.95f,20);
            for(int digit=0;digit<4;digit++)
            {
                float x=-.157f+digit*.025f;
                float height=.062f-Mathf.Abs(digit-1.3f)*.011f;
                var a=new Vector3(x,.009f,.421f);
                var b=new Vector3(x+.005f,height,.449f);
                var c=new Vector3(x+.008f,height+.002f,.484f);
                var d=new Vector3(x+.011f,height-.02f,.498f);
                Shell(a,b,.021f,.023f,leather,.96f,16);
                Shell(b,c,.019f,.02f,rubber,.9f,16);
                Shell(c,d,.017f,.018f,leather,.82f,14);
                Shell(a+Vector3.back*.012f,a+new Vector3(0,.02f,-.006f),.022f,.012f,pad,.94f,12);
            }
            Shell(palm+new Vector3(.037f,-.018f,0),palm+new Vector3(.068f,.018f,.031f),.031f,.03f,leather,.9f,16);
            Shell(palm+new Vector3(.068f,.018f,.031f),palm+new Vector3(.065f,.043f,.057f),.026f,.025f,rubber,.86f,14);
            Bake(root);
            var worldSurface=Resources.Load<Shader>("RivalCloth");
            if(worldSurface)surface.shader=worldSurface;
        }
    }
}
