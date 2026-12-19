using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        // Smooth ring sections share their vertices, preserving soft textile volumes between folds.
        void RivalLoft(Vector3[] centers,Vector2[] sizes,Color tint,int sides=28,float folds=0)
        {
            int first=vertices.Count;
            for(int ring=0;ring<centers.Length;ring++)
                for(int side=0;side<sides;side++)
                {
                    float a=side*Mathf.PI*2/sides;
                    float crease=1+folds*(Mathf.Sin(a*7+ring*1.43f)+.4f*Mathf.Sin(a*11-ring*.97f));
                    var p=centers[ring]+new Vector3(Mathf.Cos(a)*sizes[ring].x*.5f*crease,0,Mathf.Sin(a)*sizes[ring].y*.5f*crease);
                    vertices.Add(p);colors.Add(tint);
                    if(ring==0)continue;
                    int x=first+ring*sides+side,y=first+ring*sides+(side+1)%sides;
                    triangles.Add(x-sides);triangles.Add(y-sides);triangles.Add(y);
                    triangles.Add(x-sides);triangles.Add(y);triangles.Add(x);
                }
            int last=first+(centers.Length-1)*sides;
            int bottom=vertices.Count;vertices.Add(centers[0]);colors.Add(tint);
            int top=vertices.Count;vertices.Add(centers[centers.Length-1]);colors.Add(tint);
            for(int s=0;s<sides;s++)
            {
                int next=(s+1)%sides;
                triangles.Add(bottom);triangles.Add(first+next);triangles.Add(first+s);
                triangles.Add(top);triangles.Add(last+s);triangles.Add(last+next);
            }
        }
        void RivalPatch(Vector2[] outline,float back,float front,Color tint)
        {
            var middle=Vector2.zero;foreach(var p in outline)middle+=p;middle/=outline.Length;
            for(int i=0;i<outline.Length;i++)
            {
                var a=outline[i];var b=outline[(i+1)%outline.Length];
                var ia=Vector2.Lerp(a,middle,.075f);var ib=Vector2.Lerp(b,middle,.075f);
                Face(new Vector3(a.x,a.y,back),new Vector3(b.x,b.y,back),new Vector3(ib.x,ib.y,front),new Vector3(ia.x,ia.y,front),tint);
                Face(new Vector3(ia.x,ia.y,front),new Vector3(ib.x,ib.y,front),new Vector3(middle.x,middle.y,front+.006f),new Vector3(middle.x,middle.y,front+.006f),tint);
            }
        }
        void RivalFinish(Transform root)
        {
            Bake(root);surface.shader=Resources.Load<Shader>("RivalCloth");
        }
        public void RivalTorso(Transform root,bool heavy)
        {
            var textile=Paint("#50544e",.055f);var seam=Paint("#74796a",.065f);
            var armor=Paint(heavy?"#4b5354":"#515b59",.34f);var red=Paint("#b65535",.18f);
            var strap=Paint("#282f2b",.06f);var buckle=Paint("#8a9387",.57f);
            float breadth=heavy?1.075f:1;
            RivalLoft(new[]{new Vector3(0,-.075f,0),new Vector3(0,.015f,0),new Vector3(0,.125f,-.008f),
                new Vector3(0,.22f,0),new Vector3(0,.35f,.008f),new Vector3(0,.455f,.003f),
                new Vector3(0,.50f,-.002f),new Vector3(0,.554f,-.01f)},
                new[]{new Vector2(.277f,.19f),new Vector2(.304f,.222f),new Vector2(.289f,.204f),
                    new Vector2(.306f,.216f),new Vector2(.36f*breadth,.254f),new Vector2(.386f*breadth,.235f),
                    new Vector2(.343f*breadth,.207f),new Vector2(.147f,.14f)},textile,32,.024f);
            // The fabric below the carrier falls in shallow irregular folds, with a covered front zip.
            for(int j=0;j<4;j++)
            {
                float y=.165f+j*.027f;
                Shell(new Vector3(-.096f,y,.088f),new Vector3(.092f,y+.009f,.089f),.012f,.013f,j%2==0?textile:seam,1,10);
            }
            Plate(0,.292f,.125f,.021f,.304f,.011f,strap);
            for(int j=0;j<8;j++)Plate(0,.188f+j*.027f,.133f,.007f,.006f,.004f,buckle);
            // Contoured chest plate ends above the flexible abdominal panel.
            RivalPatch(new[]{new Vector2(-.137f,.465f),new Vector2(-.095f,.5f),new Vector2(.095f,.5f),
                new Vector2(.137f,.465f),new Vector2(.148f,.322f),new Vector2(.103f,.275f),
                new Vector2(-.103f,.275f),new Vector2(-.148f,.322f)},.11f,.158f,armor);
            Plate(0,.454f,.166f,.201f,.025f,.009f,red);
            Plate(0,.401f,.173f,.172f,.046f,.011f,Paint("#353e3d",.21f));
            for(int i=0;i<3;i++)Plate(-.045f+i*.045f,.401f,.181f,.023f,.024f,.005f,red);
            for(int side=-1;side<=1;side+=2)
            {
                // Shoulder webbing follows the clavicle instead of forming a separate square block.
                Shell(new Vector3(side*.147f,.486f,.058f),new Vector3(side*.129f,.289f,.147f),.035f,.018f,strap,1,12);
                Plate(side*.133f,.451f,.126f,.043f,.05f,.019f,buckle);
                Plate(side*.133f,.451f,.138f,.024f,.028f,.008f,strap);
                for(int j=0;j<3;j++)Plate(side*.17f,.36f-j*.034f,.122f,.04f,.013f,.019f,strap);
                var shoulder=new Vector3(side*.196f,.48f,-.008f);
                Shell(shoulder+new Vector3(-side*.034f,.012f,0),shoulder+new Vector3(side*.038f,-.033f,0),
                    .109f,.149f,heavy?armor:textile,1.10f,20);
                Shell(shoulder+new Vector3(-side*.01f,.025f,-.005f),shoulder+new Vector3(side*.032f,-.005f,-.005f),
                    .113f,.153f,red,1.02f,20);
                // A side elastic cummerbund closes around the ribs.
                for(int j=0;j<3;j++)
                    Shell(new Vector3(side*.158f,.27f-j*.033f,-.068f),new Vector3(side*.162f,.27f-j*.033f,.071f),.021f,.025f,strap,1,10);
                Plate(side*.162f,.148f,0,.033f,.074f,.231f,strap);
                Plate(side*.18f,.151f,.026f,.042f,.051f,.041f,buckle);
                Plate(side*.18f,.151f,.05f,.024f,.028f,.007f,strap);
            }
            // Magazine pockets are fabric volumes with fastening flaps and short retention tabs.
            for(int j=-1;j<=1;j++)
            {
                float x=j*.08f;
                RivalLoft(new[]{new Vector3(x,.205f,.139f),new Vector3(x,.222f,.155f),new Vector3(x,.325f,.15f),new Vector3(x,.345f,.143f)},
                    new[]{new Vector2(.067f,.057f),new Vector2(.071f,.066f),new Vector2(.071f,.063f),new Vector2(.064f,.053f)},strap,14,.015f);
                Plate(x,.337f,.186f,.065f,.031f,.012f,textile);
                Plate(x,.284f,.191f,.017f,.073f,.008f,seam);
                Plate(x,.269f,.197f,.018f,.017f,.004f,buckle);
            }
            RivalLoft(new[]{new Vector3(0,.115f,0),new Vector3(0,.15f,0)},new[]{new Vector2(.316f,.234f),new Vector2(.315f,.231f)},strap,28);
            Plate(0,.131f,.123f,.066f,.042f,.014f,buckle);
            Plate(0,.131f,.133f,.039f,.021f,.004f,strap);
            Plate(-.185f,.156f,-.026f,.087f,.13f,.109f,textile,.93f);
            Plate(-.188f,.198f,.032f,.077f,.035f,.014f,red);
            // Backpack contour, padding channels and top grab handle are visible when flanking the opponent.
            RivalLoft(new[]{new Vector3(0,.18f,-.137f),new Vector3(0,.22f,-.169f),new Vector3(0,.43f,-.171f),new Vector3(0,.48f,-.146f)},
                new[]{new Vector2(.20f,.10f),new Vector2(.255f,.129f),new Vector2(.251f,.123f),new Vector2(.19f,.084f)},textile,24,.011f);
            Plate(0,.342f,-.243f,.164f,.184f,.019f,strap);
            for(int j=0;j<4;j++)Plate(0,.402f-j*.039f,-.257f,.133f,.011f,.009f,seam);
            foreach(int side in new[]{-1,1})
            {
                Shell(new Vector3(side*.093f,.225f,-.226f),new Vector3(side*.093f,.433f,-.221f),.017f,.016f,strap,1,10);
                Plate(side*.093f,.326f,-.24f,.028f,.039f,.017f,buckle);
                Shell(new Vector3(side*.041f,.476f,-.136f),new Vector3(side*.041f,.505f,-.14f),.011f,.011f,strap,1,10);
            }
            Shell(new Vector3(-.042f,.505f,-.14f),new Vector3(.042f,.505f,-.14f),.014f,.011f,strap,1,10);
            // Soft collar protects the neck and masks the animated joint beneath the head mesh.
            RivalLoft(new[]{new Vector3(0,.51f,-.01f),new Vector3(0,.55f,-.01f),new Vector3(0,.57f,-.012f)},
                new[]{new Vector2(.175f,.157f),new Vector2(.166f,.145f),new Vector2(.137f,.127f)},strap,28,.018f);
            if(heavy)
            {
                RivalPatch(new[]{new Vector2(-.10f,.262f),new Vector2(.10f,.262f),new Vector2(.085f,.175f),new Vector2(-.085f,.175f)},.126f,.159f,armor);
                Plate(0,.485f,.137f,.223f,.023f,.039f,red);
                foreach(int side in new[]{-1,1})
                    Plate(side*.127f,.344f,-.156f,.037f,.227f,.066f,armor);
            }
            RivalFinish(root);
        }
        public void RivalHead(Transform root,bool heavy)
        {
            var textile=Paint("#353d39",.07f);var helmet=Paint(heavy?"#535d5d":"#59635c",.28f);
            var red=Paint("#b55535",.19f);var glass=Paint("#213e42",.83f);var highlight=Paint("#73938d",.72f);
            // The head is human proportioned under the covered helmet and separate eye protection.
            RivalLoft(new[]{new Vector3(0,0,-.008f),new Vector3(0,.07f,0),new Vector3(0,.12f,.004f),new Vector3(0,.202f,0),new Vector3(0,.267f,-.012f)},
                new[]{new Vector2(.113f,.116f),new Vector2(.135f,.135f),new Vector2(.171f,.18f),new Vector2(.176f,.194f),new Vector2(.145f,.158f)},textile,32,.014f);
            RivalLoft(new[]{new Vector3(0,.205f,-.01f),new Vector3(0,.255f,-.015f),new Vector3(0,.302f,-.016f),new Vector3(0,.329f,-.016f),new Vector3(0,.34f,-.016f)},
                new[]{new Vector2(.208f,.236f),new Vector2(.219f,.246f),new Vector2(.179f,.214f),new Vector2(.112f,.142f),new Vector2(.047f,.063f)},helmet,36,.007f);
            // Curved wraparound goggle lens follows the forehead and catches a restrained wet highlight.
            for(int j=0;j<22;j++)
            {
                float a=(-69+j*138f/22)*Mathf.Deg2Rad,b=(-69+(j+1)*138f/22)*Mathf.Deg2Rad;
                Vector3 P(float t,float y,float extra)=>new Vector3(Mathf.Sin(t)*(.097f+extra),y,Mathf.Cos(t)*(.112f+extra));
                Face(P(a,.151f,.005f),P(b,.151f,.005f),P(b,.214f,.005f),P(a,.214f,.005f),glass);
                Face(P(a,.149f,.005f),P(b,.149f,.005f),P(b,.156f,.005f),P(a,.156f,.005f),rubber);
                Face(P(a,.211f,.008f),P(b,.211f,.008f),P(b,.22f,.008f),P(a,.22f,.008f),helmet);
                if(j>4 && j<14) Face(P(a,.198f,.0065f),P(b,.198f,.0065f),P(b,.202f,.0065f),P(a,.202f,.0065f),highlight);
            }
            RivalPatch(new[]{new Vector2(-.057f,.15f),new Vector2(0,.16f),new Vector2(.057f,.15f),
                new Vector2(.062f,.093f),new Vector2(.034f,.065f),new Vector2(-.034f,.065f),new Vector2(-.062f,.093f)},.087f,.127f,graphite);
            for(int j=0;j<4;j++)Plate(0,.091f+j*.011f,.135f,.054f,.004f,.006f,rubber);
            Plate(0,.244f,.109f,.048f,.056f,.021f,graphite);
            Plate(0,.251f,.122f,.027f,.031f,.01f,red);
            foreach(int side in new[]{-1,1})
            {
                // Ear cups, goggle straps and a close-fitted chin retention harness.
                Shell(new Vector3(side*.082f,.184f,-.008f),new Vector3(side*.118f,.184f,-.008f),.079f,.092f,rubber,1,24);
                Shell(new Vector3(side*.116f,.184f,-.008f),new Vector3(side*.126f,.184f,-.008f),.059f,.077f,helmet,1,24);
                Shell(new Vector3(side*.09f,.22f,-.078f),new Vector3(side*.097f,.224f,.048f),.019f,.016f,red,1,12);
                Shell(new Vector3(side*.087f,.154f,.006f),new Vector3(side*.056f,.067f,.076f),.017f,.016f,rubber,1,12);
                Tube(side*.063f,.107f,.12f,.035f,.031f,steel);
                Tube(side*.063f,.107f,.137f,.022f,.01f,graphite);
                Plate(side*.056f,.274f,.091f,.015f,.007f,.007f,Paint("#d29960",.26f));
            }
            // Short radio boom and rear counterweight distinguish this from the player head silhouettes.
            Shell(new Vector3(-.125f,.18f,.012f),new Vector3(-.119f,.127f,.091f),.006f,.006f,rubber,1,10);
            Shell(new Vector3(-.119f,.127f,.091f),new Vector3(-.071f,.123f,.142f),.006f,.006f,rubber,1,10);
            Plate(-.067f,.123f,.142f,.017f,.013f,.023f,graphite);
            Plate(0,.237f,-.134f,.075f,.051f,.027f,rubber);
            Plate(0,.237f,-.151f,.043f,.016f,.008f,red);
            if(heavy)
            {
                Plate(0,.221f,.112f,.162f,.014f,.03f,helmet);
                foreach(int side in new[]{-1,1})
                    Shell(new Vector3(side*.091f,.166f,.062f),new Vector3(side*.076f,.074f,.073f),.032f,.041f,helmet,.9f,16);
            }
            RivalFinish(root);
        }
    }
}
