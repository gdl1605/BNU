using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        // Shoulder centre is the origin. +Z is forward, both palms contact the fore-end/grip.
        public Vector3 RivalUpper(Transform root,bool heavy)
        {
            var textile=Paint(heavy?"#343b40":"#3a4141",.07f);
            var trim=Paint("#b34f31",.2f);
            var glove=Paint("#282e2e",.08f);
            var stitch=Paint("#777c6e",.08f);
            var metal=Paint("#66727a",.62f);
            var plate=Paint("#303a42",.27f);
            var key=new Vector3(.115f,.09f,0);
            float muzzle=heavy?.88f:.71f;
            // Elbows stay outside the vest. The left forearm reaches beneath the weapon.
            var rs=new Vector3(.205f,0,0);
            var re=new Vector3(.327f,-.228f,.085f);
            var rw=new Vector3(.157f,-.073f,.254f);
            var ls=new Vector3(-.205f,0,0);
            var le=new Vector3(-.171f,-.178f,.185f);
            var lw=new Vector3(.052f,-.005f,.449f);
            RivalSleeve(rs,re,rw,textile,trim,heavy);
            RivalSleeve(ls,le,lw,textile,trim,heavy);
            // Trigger-hand palm and articulated fingers curl around the pistol grip.
            Shell(rw,new Vector3(.136f,-.041f,.283f),.093f,.081f,glove,.88f,16);
            for(int finger=0;finger<3;finger++)
            {
                float y=-.034f-finger*.021f;
                var a=new Vector3(.164f,y,.285f);
                var b=new Vector3(.138f,y-.004f,.314f);
                var c=new Vector3(.101f,y-.003f,.312f);
                var d=new Vector3(.086f,y+.006f,.287f);
                Shell(a,b,.023f,.024f,glove,.97f,12);
                Shell(b,c,.021f,.022f,rubber,.94f,12);
                Shell(c,d,.019f,.02f,glove,.87f,12);
                Shell(a+Vector3.up*.008f,b+Vector3.up*.008f,.007f,.009f,plate,1,10);
                for(int j=0;j<3;j++)
                {
                    var p=Vector3.Lerp(a,b,.2f+j*.25f)+Vector3.up*.013f;
                    Shell(p,p+Vector3.forward*.003f,.0017f,.0017f,stitch,1,6);
                }
            }
            // An extended index finger meets the trigger through the open guard.
            Shell(new Vector3(.16f,-.011f,.285f),new Vector3(.16f,-.013f,.333f),.021f,.022f,glove,.91f,14);
            Shell(new Vector3(.16f,-.013f,.333f),new Vector3(.13f,-.022f,.341f),.019f,.02f,rubber,.9f,12);
            Shell(new Vector3(.13f,-.022f,.341f),new Vector3(.117f,-.022f,.323f),.017f,.018f,glove,.84f,12);
            Shell(new Vector3(.157f,-.019f,.258f),new Vector3(.119f,.016f,.279f),.035f,.032f,glove,.86f,14);
            Shell(new Vector3(.119f,.016f,.279f),new Vector3(.099f,.01f,.3f),.028f,.026f,rubber,.88f,12);
            // Supporting palm wraps under the fore-end, retaining visible fingers and thumb.
            Shell(lw,new Vector3(.077f,.025f,.479f),.089f,.075f,glove,.9f,18);
            for(int finger=0;finger<4;finger++)
            {
                float z=.449f+finger*.026f;
                var a=new Vector3(.071f,.03f,z);
                var b=new Vector3(.111f,.013f,z+.005f);
                var c=new Vector3(.148f,.041f,z+.008f);
                var d=new Vector3(.151f,.069f,z+.008f);
                Shell(a,b,.023f,.025f,glove,.96f,14);
                Shell(b,c,.022f,.022f,rubber,.91f,14);
                Shell(c,d,.018f,.019f,glove,.85f,12);
                Shell(a+Vector3.up*.011f,a+new Vector3(.022f,.005f,.002f),.023f,.012f,plate,.9f,10);
                Shell(b+Vector3.forward*.012f,c+Vector3.forward*.012f,.0017f,.0017f,stitch,1,6);
            }
            Shell(new Vector3(.057f,.028f,.449f),new Vector3(.073f,.081f,.456f),.034f,.032f,glove,.87f,14);
            Shell(new Vector3(.073f,.081f,.456f),new Vector3(.086f,.091f,.493f),.027f,.026f,rubber,.87f,12);
            // Distinct rifle/compact silhouettes share the same shoulder and palm contact points.
            Plate(key.x,.073f,.105f,.071f,.108f,.175f,rubber,.89f);
            Plate(key.x,.122f,.103f,.073f,.034f,.147f,plate);
            Plate(key.x,.066f,.023f,.086f,.132f,.028f,rubber);
            for(int j=0;j<5;j++) Plate(key.x,.018f+j*.021f,.007f,.075f,.007f,.006f,textile);
            Plate(key.x,.089f,.295f,.082f,.091f,.248f,plate);
            Plate(key.x,.116f,.294f,.079f,.035f,.224f,metal,.96f);
            Plate(key.x,.052f,.31f,.073f,.038f,.169f,graphite);
            // Grip is inclined toward the firing wrist, with separate rubber backstrap.
            Shell(new Vector3(key.x,.048f,.283f),new Vector3(key.x,-.093f,.263f),.048f,.067f,rubber,.86f,12);
            for(int j=0;j<5;j++) Plate(key.x,-.012f-j*.016f,.248f-j*.0015f,.052f,.006f,.039f,textile);
            // Open trigger guard and polished trigger remain visible around the index finger.
            Shell(new Vector3(key.x,.037f,.342f),new Vector3(key.x,-.039f,.342f),.009f,.01f,metal,1,12);
            Shell(new Vector3(key.x,-.039f,.342f),new Vector3(key.x,-.039f,.288f),.009f,.01f,metal,1,12);
            Shell(new Vector3(key.x,.037f,.317f),new Vector3(key.x,-.02f,.324f),.007f,.009f,steel,1,12);
            // Detachable magazine is ahead of the firing hand.
            Shell(new Vector3(key.x,.048f,.373f),new Vector3(key.x,-.133f,.403f),heavy?.065f:.047f,heavy?.1f:.078f,graphite,.87f,12);
            Plate(key.x,-.134f,.403f,heavy?.071f:.054f,.018f,heavy?.107f:.084f,rubber);
            for(int j=0;j<5;j++)
                foreach(int sign in new[]{-1,1})
                    Plate(key.x+sign*(heavy?.034f:.025f),-.001f-j*.026f,.379f+j*.004f,.005f,.008f,.055f,metal);
            // A skeletal handguard gives real negative spaces around the inner barrel.
            float front=heavy?.681f:.563f;
            float length=front-.402f;
            Tube(key.x,key.y,(front+.39f)/2,.034f,front-.39f,metal);
            foreach(int sign in new[]{-1,1})
            {
                Plate(key.x+sign*.034f,.088f,.402f+length*.5f,.023f,.064f,length,graphite);
                Plate(key.x+sign*.038f,.111f,.403f+length*.5f,.019f,.016f,length*.9f,heavy?metal:trim);
                int count=heavy?8:5;
                for(int j=0;j<count;j++)
                {
                    float z=.425f+j*(length-.025f)/count;
                    Shell(new Vector3(key.x+sign*.033f,.06f,z),new Vector3(key.x+sign*.022f,.117f,z),.013f,.012f,metal,1,8);
                }
            }
            Plate(key.x,.054f,(front+.402f)*.5f,.073f,.018f,length,rubber);
            Plate(key.x,.125f,(front+.402f)*.5f,.066f,.015f,length,plate);
            for(int j=0;j<12;j++) Plate(key.x,.136f,.222f+j*.025f,.061f,.009f,.012f,metal);
            Tube(key.x,key.y,(muzzle+front)/2,.032f,muzzle-front,steel);
            Tube(key.x,key.y,muzzle-.043f,heavy?.058f:.071f,.098f,graphite,.48f);
            for(int j=0;j<4;j++) Tube(key.x,key.y,muzzle-.077f+j*.024f,heavy?.062f:.075f,.008f,metal,.56f);
            Tube(key.x,key.y,muzzle+.008f,.032f,.006f,dark,.61f);
            // Compact reflector sight stays beneath the character's eye line.
            Plate(key.x,.151f,.301f,.059f,.03f,.109f,graphite);
            Shell(new Vector3(key.x,.194f,.27f),new Vector3(key.x,.194f,.332f),.075f,.07f,plate,.95f,16,.77f);
            Shell(new Vector3(key.x,.194f,.266f),new Vector3(key.x,.194f,.273f),.078f,.073f,metal,1,16,.85f);
            // Receiver controls, chamber, retained screws and faction identification strip.
            foreach(int sign in new[]{-1,1})
            {
                float x=key.x+sign*.044f;
                Plate(x,.087f,.302f,.009f,.033f,.107f,dark);
                Plate(x+sign*.006f,.088f,.309f,.005f,.012f,.071f,metal);
                Plate(x+sign*.008f,.064f,.282f,.004f,.007f,.088f,trim);
                for(int j=0;j<3;j++)
                    Shell(new Vector3(x,.113f,.222f+j*.067f),new Vector3(x+sign*.008f,.113f,.222f+j*.067f),.009f,.009f,steel,1,12);
                Plate(x+sign*.011f,.094f,.239f,.017f,.012f,.036f,rubber);
            }
            if(heavy)
            {
                // Long rifle carries a two-point sling and a short under-barrel protective rail.
                Shell(new Vector3(.157f,.061f,.128f),new Vector3(.232f,-.116f,.216f),.014f,.008f,textile,1,10);
                Shell(new Vector3(.232f,-.116f,.216f),new Vector3(.156f,.055f,.591f),.014f,.008f,textile,1,10);
                Plate(key.x,.043f,.646f,.061f,.025f,.095f,rubber);
            }
            RivalFinish(root);
            return new Vector3(key.x,key.y,muzzle+.014f);
        }

        void RivalSleeve(Vector3 shoulder,Vector3 elbow,Vector3 wrist,Color fabric,Color id,bool heavy)
        {
            var upper=(elbow-shoulder).normalized;
            var lower=(wrist-elbow).normalized;
            float size=heavy?.159f:.143f;
            Shell(shoulder,elbow,size,size*.97f,fabric,.76f,18);
            Shell(elbow,wrist,size*.76f,size*.77f,fabric,.64f,18);
            // Soft folds follow the limb axis, leaving the elbow visibly articulated.
            for(int j=0;j<4;j++)
            {
                var at=Vector3.Lerp(shoulder,elbow,.26f+j*.16f);
                float r=size*(.92f-j*.065f);
                Shell(at-upper*.005f,at+upper*.012f,r,r*.97f,j%2==0?fabric:cloth,.97f,18);
            }
            Shell(elbow-lower*.02f,elbow+lower*.026f,size*.83f,size*.85f,rubber,.96f,16);
            for(int j=0;j<4;j++)
            {
                var at=Vector3.Lerp(elbow,wrist,.18f+j*.19f);
                float r=size*(.75f-j*.058f);
                Shell(at-lower*.006f,at+lower*.01f,r,r*.94f,j%2==0?cloth:fabric,.95f,16);
            }
            Shell(wrist-lower*.035f,wrist+lower*.006f,.085f,.081f,rubber,.94f,18);
            Shell(wrist-lower*.028f,wrist-lower*.015f,.09f,.085f,graphite,1,18);
            int sign=shoulder.x>0?1:-1;
            var badge=Vector3.Lerp(shoulder,elbow,.20f)+new Vector3(sign*size*.38f,.013f,.027f);
            Shell(badge-upper*.035f,badge+upper*.035f,.035f,.012f,id,1,8);
            for(int j=0;j<3;j++)
            {
                var p=Vector3.Lerp(shoulder,elbow,.17f+j*.049f)+new Vector3(sign*size*.46f,0,.013f);
                Shell(p,p+Vector3.forward*.027f,.005f,.005f,steel,1,8);
            }
        }
    }
}
