using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        // Builder geometry, hands and sleeves finish in upper's single renderer, which PeerBlade hides.
        public Vector3 PartnerUpper(Transform root,Operator role,Gun weapon,int tier)
        {
            const float size=.64f;
            var mount=new Vector3(.115f,.0868f,.06f);
            Vector3 At(Vector3 p) => mount+p*size;
            void Segment(Vector3 a,Vector3 b,float w,float h,Color c,float taper=1,int segments=18)
                => Shell(At(a),At(b),w*size,h*size,c,taper,segments);
            void Patch(Vector3 p,float w,float h,float d,Color c)
                => Plate(mount.x+p.x*size,mount.y+p.y*size,mount.z+p.z*size,w*size,h*size,d*size,c);

            var temporary=new GameObject("队友配装源网格");
            temporary.SetActive(false);
            float length=Build(temporary.transform,weapon,role,false,tier);
            var source=mesh.vertices;
            var sourceColors=mesh.colors;
            var sourceIndices=mesh.triangles;
            for(int i=0;i<source.Length;i++)vertices.Add(At(source[i]));
            colors.AddRange(sourceColors);
            triangles.AddRange(sourceIndices);
            Object.Destroy(temporary);
            // These arms are world-animated by RivalActor; first-person magazine deformation stays off.
            firearm=false;
            supportingStart=firingStart=-1;
            var fabric=Color.Lerp(Paint(role.color,.08f),Paint("#465046",.08f),.76f);
            var id=Paint(role.color,.16f);
            var glove=Paint("#323c35",.08f);
            var stitch=Paint("#87917f",.08f);
            var pad=Paint("#38484b",.29f);
            var rw=new Vector3(.055f,-.18f,.17f);
            var lw=new Vector3(-.161f,-.137f,.48f);
            bool heavy=role.id=="rock";
            RivalSleeve(new Vector3(.205f,0,0),new Vector3(.319f,-.204f,.058f),At(rw),fabric,id,heavy);
            RivalSleeve(new Vector3(-.205f,0,0),new Vector3(-.171f,-.178f,.185f),At(lw),fabric,id,heavy);
            // Right hand seats on the sloping grip, following the generated grip's change in Z by height.
            Segment(rw,new Vector3(.035f,-.15f,.215f),.109f,.096f,glove,.86f,22);
            Segment(new Vector3(.035f,-.15f,.211f),new Vector3(.022f,-.132f,.239f),.1f,.091f,glove,.94f,20);
            for(int digit=0;digit<3;digit++)
            {
                float y=-.135f-digit*.03f,z=.211f-digit*.011f;
                var a=new Vector3(.055f,y,z-.015f);
                var b=new Vector3(.039f,y-.004f,z+.034f);
                var c=new Vector3(-.026f,y+.003f,z+.031f);
                var d=new Vector3(-.041f,y+.012f,z-.005f);
                Segment(a,b,.029f,.03f,glove,.97f,16);
                Segment(b,c,.027f,.028f,rubber,.93f,16);
                Segment(c,d,.023f,.025f,glove,.86f,14);
                Segment(a+Vector3.right*.008f,b+Vector3.right*.007f,.012f,.021f,pad,.92f,12);
            }
            Segment(new Vector3(.054f,-.107f,.246f),new Vector3(.081f,-.089f,.304f),.027f,.028f,glove,.92f,18);
            Segment(new Vector3(.081f,-.089f,.304f),new Vector3(.081f,-.082f,.342f),.023f,.024f,rubber,.78f,16);
            Segment(new Vector3(.059f,-.128f,.211f),new Vector3(.016f,-.088f,.239f),.043f,.041f,glove,.88f,18);
            Segment(new Vector3(.016f,-.088f,.239f),new Vector3(-.034f,-.09f,.262f),.034f,.031f,rubber,.83f,16);
            // Left wrist continues into the support palm, fingers wrap beneath both fore-end rails.
            var along=(lw-new Vector3(-.49f,-.39f,.015f)).normalized;
            Segment(lw,lw+along*.096f,.119f,.104f,glove,.96f,20);
            Segment(lw+along*.04f,new Vector3(-.068f,-.078f,.673f),.12f,.107f,glove,.89f,20);
            for(int digit=0;digit<4;digit++)
            {
                float z=.544f+digit*.039f,x=-.097f+.004f*digit;
                var a=new Vector3(x,-.077f,z);
                var b=new Vector3(x+.044f,-.105f,z+.006f);
                var c=new Vector3(.026f,-.089f,z+.004f);
                Segment(a,b,.033f,.032f,glove,1,16);
                Segment(b,c,.032f,.03f,rubber,.9f,16);
                Segment(c,c+new Vector3(.045f,.042f,0),.029f,.028f,glove,.83f,16);
                Patch(new Vector3(x-.021f,-.057f,z),.031f,.018f,.027f,pad);
                for(int j=0;j<3;j++)
                    Patch(new Vector3(x-.041f,-.048f,z-.008f+j*.008f),.002f,.004f,.002f,stitch);
            }
            Segment(new Vector3(-.128f,-.096f,.506f),new Vector3(-.1f,.004f,.566f),.053f,.049f,glove,.86f,18);
            Segment(new Vector3(-.1f,.004f,.566f),new Vector3(-.078f,.022f,.649f),.045f,.041f,rubber,.79f,18);
            mesh.Clear();
            Bake(root);
            var worldShader=Resources.Load<Shader>("RivalCloth");
            if(worldShader)surface.shader=worldShader;
            return At(new Vector3(0,.005f,length+.018f));
        }
    }
}
