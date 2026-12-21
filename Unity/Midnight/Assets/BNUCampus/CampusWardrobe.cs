#if !MIDNIGHT_SERVER
using UnityEngine;
namespace Bnu {
static partial class Students {
 sealed partial class Tailor {
    const int milk=0xfff5dd,coal=0x231c30,deep=0x1b2e53,lemon=0xffb52c;
    bool lead,friend,rival,monitor,teacher,assistant,reader;
    int hair,skin,jacket,sleeve,pants,detail;
    void Dress(ActorRole role){
        lead=role==ActorRole.Player;
        friend=role==ActorRole.PlayerAlly;
        rival=role==ActorRole.PlayerEnemy;
        reader=role==ActorRole.Student;
        monitor=role==ActorRole.Monitor;
        teacher=role==ActorRole.Teacher||role==ActorRole.Warden;
        assistant=role==ActorRole.Assistant;
        hair=friend?0x572734:rival?0x322138:reader?0x88412b:teacher?0x49465b:assistant?0x452535:0x232037;
        skin=rival?0xe99c71:teacher?0xf2ab7c:friend||assistant?0xffc9a4:0xffbe92;
        jacket=lead?0x225ac4:friend?0x189dbc:rival?0xdd3836:reader?0x9b80d7:monitor?0x106a5f:teacher?0xaf6841:0x3d5588;
        sleeve=lead||monitor?milk:assistant?0x96bfd6:jacket;
        detail=lead?lemon:friend?0xffd462:rival?milk:reader?0xf5c364:monitor?0xc92330:teacher?0x822236:0xf3be3d;
        pants=friend?0x2d4371:reader?0x506eb0:assistant?0xc79662:teacher?0x302c3f:0x202944;
        Face();
        Jacket();
        for(int i=0;i<2;i++) Limbs(i);
    }
    // All measurements are in metres relative to the active bone, front is +Z.
    void Line(int c,float x1,float y1,float z1,float x2,float y2,float z2,float r){
        var start=new Vector3(x1,y1,z1);var end=new Vector3(x2,y2,z2);
        var v=end-start;
        float h=v.magnitude*.5f;
        Form(c,(start+end)*.5f,Quaternion.FromToRotation(Vector3.up,v).eulerAngles,7,
            (-h-r*.36f,r*.75f,r*.75f,0,0),(-h,r,r,0,0),(h,r,r,0,0),(h+r*.36f,r*.75f,r*.75f,0,0));
    }
    // Rounded canvas seams. Using squarer rings keeps bags and pocket flaps flat.
    void Patch(int c,float x,float y,float z,float w,float h,float d,float tilt=0){
        Form(c,new Vector3(x,y,z),new Vector3(0,0,tilt),16,
             (-h,w*.79f,d*.86f,0,0),(-h*.82f,w,d,0,0),(h*.82f,w,d,0,0),(h,w*.79f,d*.86f,0,0));
    }
    void Glasses(float rx,float ry,int c){
        for(int s=-1;s<=1;s+=2){
            float lastX=.084f*s+rx,lastY=.048f;
            for(int j=1;j<=20;j++){
                float a=j*Mathf.PI/10f;
                float x=.084f*s+rx*Mathf.Cos(a),y=.048f+ry*Mathf.Sin(a);
                Line(c,lastX,lastY,.219f-lastX*lastX*.88f,x,y,.219f-x*x*.88f,.0051f);
                lastX=x;lastY=y;
            }
            Line(c,s*(.084f+rx),.054f,.198f,s*.204f,.071f,.016f,.0055f);
        }
        Line(c,-.084f+rx,.059f,.217f,.084f-rx,.059f,.217f,.005f);
    }
    void Face(){
        b=1;
        Form(skin,Vector3.zero,Vector3.zero,32,(-.105f,.041f,.049f,0,.065f),(-.092f,.094f,.104f,0,.038f),
            (-.056f,.158f,.142f,0,.03f),(-.013f,.192f,.165f,0,.023f),(.043f,.203f,.177f,0,.02f),
            (.133f,.204f,.18f,0,.013f),(.212f,.193f,.168f,0,.004f),(.277f,.144f,.122f,0,0),(.31f,.041f,.041f,0,0));
        bool wide=friend||assistant||reader;
        for(int s=-1;s<=1;s+=2){
            Oval(skin,s*.203f,.023f,0,.037f,.056f,.032f);
            Oval(0xd77160,s*.218f,.021f,.024f,.014f,.028f,.009f);
            float x=s*.082f;
            float open=teacher?.021f:wide?.044f:.037f;
            Oval(0xfff4e8,x,.045f,.177f,.043f,open,.013f,0,0,s*21,16);
            Oval(coal,x,.046f,.186f,.028f,open,.012f,0,0,s*21,16);
            Oval(friend?0x277881:0xa45731,x,.03f,.195f,.02f,open*.47f,.006f,0,0,s*21,14);
            Oval(0x201a2b,x,.052f,.197f,.016f,open*.64f,.005f,0,0,s*21,14);
            Oval(0xffffff,x-.009f,.061f,.203f,.008f,.009f,.003f);
            Oval(0xffe9b0,x+.008f,.03f,.202f,.0038f,.004f,.003f);
            Oval(hair,x,.047f+open*.88f,.185f,.041f,.008f,.007f,s*4,0,s*20);
            if(wide)Line(hair,s*.109f,.079f,.178f,s*.128f,.089f,.168f,.0045f);
            Oval(hair,s*.084f,.117f,.179f,.041f,teacher?.012f:.008f,.008f,s*(monitor||rival?14:-6),0,s*21);
            if(!teacher)Oval(0xf48774,s*.131f,-.005f,.149f,.029f,.011f,.006f,s*4,0,s*36);
            if(reader)for(int j=0;j<3;j++)Oval(0xba5b42,s*(.094f+j*.012f),-.008f+.008f*(j%2),.17f-j*.006f,.003f,.003f,.003f);
            if(!rival&&!monitor)Line(0x8a3938,0,-.049f,.177f,s*.032f,-.04f,.173f,.0045f);
        }
        if(rival||monitor)Oval(0x842d2c,0,-.045f,.178f,.029f,.0048f,.004f,rival?9:0);
        Oval(0xe48a62,0,.001f,.19f,.012f,.009f,.012f);
        if(assistant||reader)Glasses(.061f,.056f,assistant?0x702e3c:0x492c36);
        if(teacher)Glasses(.069f,.041f,0x202130);
        Hair();
    }
    // Separate curved locks taper towards the brows and overlap the crown.
    void Hair(){
        Oval(hair,0,.119f,-.077f,.231f,.228f,.191f,0,0,0,24);
        Form(hair,Vector3.zero,Vector3.zero,28,(.176f,.223f,.213f,0,-.018f),(.23f,.235f,.218f,0,-.02f),
            (.294f,.203f,.185f,-.007f,-.025f),(.345f,.137f,.12f,-.012f,-.031f),(.363f,.041f,.044f,-.016f,-.04f));
        for(int s=-1;s<=1;s+=2){
            float end=reader?-.112f:assistant?-.082f:.021f;
            Form(hair,Vector3.zero,Vector3.zero,12,(end,.006f,.009f,s*.19f,.083f),
                (end+.059f,.027f,.055f,s*.2f,.059f),(.126f,.039f,.092f,s*.194f,.041f),
                (.239f,.049f,.098f,s*.171f,.034f),(.303f,.025f,.059f,s*.139f,.026f));
            if(reader)Oval(hair,s*.151f,.062f,-.085f,.103f,.20f,.136f,s*6,0,0,14);
            if(teacher)Oval(0xb7ada9,s*.198f,.115f,.072f,.032f,.083f,.039f,s*4);
        }
        for(int j=-3;j<=3;j++){
            float x=j*.052f;
            float z=.206f-x*x*2.37f;
            float tip=(teacher?.19f:monitor?.17f:reader?.133f:assistant?.113f:friend?.095f:.095f)+.01f*(j%3);
            if(friend||assistant)tip+=.089f*Mathf.Clamp01(1-Mathf.Abs(j+(assistant?1:0))*.5f);
            if(lead)tip+=.03f*Mathf.Sin(j*2.2f);
            float bend=(j<(friend||reader?0:2)?1:-1);
            if(teacher||friend||assistant)bend=j<(assistant?-1:0)?-1:1;
            if(reader)bend=.12f;
            if(rival||monitor)z-=.023f;
            Form(j%3==0?hair+0x080508:hair,Vector3.zero,Vector3.zero,11,
                (tip,.003f,.004f,x+.025f*bend,z-.004f),(.167f+.32f*(tip-.1f),.034f,.026f,x,z),
                (.235f,.059f,.037f,x-.018f*bend,z-(rival||monitor?.055f:.018f)),(.305f,.061f,.042f,x*.85f-.02f*bend,z-.074f),
                (.34f,.027f,.027f,x*.65f,z-.144f));
        }
        if(lead){
            Oval(hair,-.047f,.341f,-.02f,.025f,.084f,.027f,48,10);
            Oval(hair,.028f,.35f,-.035f,.017f,.067f,.024f,-28,-18);
        }
        if(monitor){
            // Canvas cap, short visor and enamel pin.
            Form(jacket,Vector3.zero,Vector3.zero,24,(.206f,.275f,.285f,0,-.009f),
                (.302f,.268f,.263f,0,-.018f),(.369f,.195f,.182f,0,-.029f),(.405f,.069f,.061f,0,-.031f));
            Oval(jacket,0,.215f,.218f,.248f,.024f,.151f,0,7,0,24);
            Oval(lemon,0,.313f,.24f,.031f,.033f,.012f);
            Oval(milk,0,.408f,-.032f,.025f,.017f,.026f);
        }
        if(friend){
            Band(detail,0,.293f,-.17f,.091f,.026f,.078f,0,-30);
            Form(hair,Vector3.zero,Vector3.zero,16,(-.057f,.012f,.013f,.235f,-.304f),(.035f,.087f,.092f,.174f,-.327f),
                (.184f,.119f,.113f,.129f,-.332f),(.315f,.113f,.111f,.079f,-.267f),(.39f,.069f,.065f,.045f,-.198f),(.41f,.017f,.018f,.026f,-.18f));
            Oval(detail,0,.337f,-.19f,.099f,.058f,.07f);
            for(int s=-1;s<=1;s+=2){
                Line(detail,.126f*s,.289f,.111f,.172f*s,.236f,.107f,.009f);
                Line(milk,.143f*s,.29f,.098f,.185f*s,.242f,.095f,.008f);
            }
        }
        if(assistant){
            Oval(hair,.063f,.335f,-.17f,.122f,.111f,.121f,0,0,0,16);
            Band(lemon,.06f,.299f,-.174f,.12f,.014f,.11f,-14);
        }
        if(rival){
            Form(0xa22334,Vector3.zero,Vector3.zero,24,(.192f,.254f,.243f,0,-.012f),(.283f,.248f,.242f,0,-.021f),
                (.368f,.211f,.198f,0,-.036f),(.422f,.117f,.125f,.015f,-.061f),(.439f,.04f,.05f,.015f,-.07f));
            Band(0xee4136,0,.234f,-.021f,.282f,.051f,.276f,-3);
            Patch(milk,-.07f,.238f,.236f,.035f,.027f,.009f,-5);
            Band(0xbb2938,-.071f,.236f,.25f,.008f,.02f,.005f,29);
        }
    }
    void Jacket(){
        b=0;
        hem=true;
        float bottom=teacher?-.148f:assistant?-.105f:friend?-.105f:-.081f;
        Form(jacket,Vector3.zero,Vector3.zero,24,(bottom,.199f,.137f,0,0),(bottom+.042f,.221f,.16f,0,0),
            (.083f,.21f,.156f,0,0),(.223f,.193f,.146f,0,0),(.338f,.216f,.148f,0,0),
            (.409f,.222f,.12f,0,0),(.462f,.123f,.085f,0,0));
        Band(skin,0,.482f,0,.073f,.071f,.07f);
        if(lead||rival||monitor){
            Band(jacket,0,bottom,0,.219f,.035f,.166f);
            for(int i=0;i<2;i++)Band(milk,0,bottom-.011f+i*.02f,0,.221f,.005f,.168f);
        }
        hem=false;
        if(friend||rival){
            Oval(jacket,0,.427f,-.082f,.203f,.119f,.198f);
            Band(jacket,0,.435f,.001f,.178f,.05f,.146f);
            for(int s=-1;s<=1;s+=2){
                Line(milk,s*.056f,.437f,.147f,s*.062f,.231f,.172f,.006f);
                Band(detail,s*.063f,.224f,.174f,.009f,.018f,.009f);
            }
            Patch(jacket,0,.062f,.148f,.14f,.066f,.023f);
            for(int s=-1;s<=1;s+=2)Line(milk,s*.09f,.117f,.17f,s*.136f,.045f,.149f,.006f);
            if(friend){
                for(int s=-1;s<=1;s+=2){
                    Oval(deep,s*.123f,.419f,.094f,.043f,.062f,.081f,-s*13);
                    Oval(lemon,s*.145f,.419f,.121f,.032f,.059f,.066f,-s*13);
                }
            }
        }else{
            Band(milk,0,.45f,0,.13f,.029f,.113f);
            if(lead){
                Band(deep,0,.468f,0,.147f,.025f,.129f);
                Band(milk,0,.47f,0,.15f,.006f,.132f);
                Line(milk,0,-.055f,.162f,0,.432f,.146f,.006f);
                // From the front, local -X is the viewer's right.
                Line(milk,-.064f,.253f,.158f,-.064f,.338f,.158f,.009f);
                for(int i=0;i<2;i++){
                    Oval(milk,-.089f,.274f+i*.04f,.153f,.03f,.024f,.012f);
                    Oval(jacket,-.088f,.274f+i*.04f,.165f,.015f,.011f,.006f);
                }
            }else{
                Form(milk,Vector3.zero,Vector3.zero,12,(.211f,.011f,.007f,0,.156f),
                    (.368f,.08f,.025f,0,.132f),(.446f,.089f,.026f,0,.11f));
                for(int s=-1;s<=1;s+=2){
                    Line(teacher?0x643933:deep,s*.093f,.443f,.135f,0,.207f,.16f,teacher?.026f:.012f);
                    Line(milk,s*.063f,.447f,.149f,s*.037f,.38f,.164f,.021f);
                }
                if(teacher||monitor){
                    Band(teacher?detail:deep,0,.328f,.177f,.024f,.101f,.013f);
                    Band(teacher?detail:deep,0,.415f,.178f,.034f,.029f,.02f);
                }
            }
            for(int j=0;j<(lead?5:3);j++)Oval(teacher?0x56352d:milk,.015f,.007f+j*.079f,.16f,.011f,.011f,.007f);
            for(int s=-1;s<=1;s+=2)Line(teacher?0x693931:milk,s*.09f,.094f,.144f,s*.148f,.01f,.119f,.009f);
        }
        if(monitor||assistant){
            for(int s=-1;s<=1;s+=2)Line(detail,s*.101f,.443f,.153f,s*.007f,.156f,.202f,.007f);
            Patch(milk,0,.113f,.204f,.05f,.063f,.008f);
            Patch(deep,0,.148f,.214f,.046f,.012f,.005f);
            Patch(0x4696ad,.021f,.102f,.214f,.017f,.021f,.005f);
            for(int i=0;i<2;i++)Line(deep,-.035f,.11f-.019f*i,.215f,-.005f,.11f-.019f*i,.215f,.003f);
        }
        if(lead||friend||rival){
            int pack=lead?0xe88b27:deep;
            Patch(pack,0,.217f,-.189f,.206f,.239f,.122f);
            Patch(lead?0xac4927:jacket,0,.112f,-.292f,.169f,.101f,.049f);
            Patch(milk,0,.293f,-.311f,.038f,.031f,.007f,45);
            for(int k=-1;k<=1;k+=2)Line(pack,.008f*k,.281f,-.319f,.008f*k,.305f,-.319f,.003f);
            Line(0x402b37,-.12f,.16f,-.329f,.12f,.16f,-.329f,.005f);
            Line(lemon,.086f,.155f,-.336f,.079f,.122f,-.343f,.009f);
            Line(pack,-.065f,.421f,-.174f,0,.49f,-.178f,.013f);
            Line(pack,.065f,.421f,-.174f,0,.49f,-.178f,.013f);
            for(int s=-1;s<=1;s+=2){
                Line(pack,s*.158f,.428f,-.097f,s*.144f,.434f,.089f,.031f);
                Line(pack,s*.144f,.434f,.089f,s*.16f,.274f,.122f,.024f);
                Line(pack,s*.16f,.274f,.122f,s*.197f,.04f,-.009f,.023f);
                Line(pack,s*.197f,.04f,-.009f,s*.135f,.052f,-.196f,.021f);
                Band(0x412d34,s*.16f,.266f,.126f,.029f,.018f,.026f);
            }
        }else if(reader||assistant){
            Line(0x573a3d,.146f,.433f,.132f,-.196f,-.045f,.176f,.019f);
            Line(0x573a3d,.146f,.433f,.132f,.143f,.46f,-.066f,.017f);
            Line(0x573a3d,.143f,.46f,-.066f,.064f,.355f,-.147f,.018f);
            Line(0x573a3d,.064f,.355f,-.147f,-.038f,.22f,-.155f,.018f);
            Line(0x573a3d,-.038f,.22f,-.155f,-.165f,.05f,-.167f,.018f);
            Line(0x573a3d,-.165f,.05f,-.167f,-.222f,-.036f,.121f,.019f);
            Patch(reader?0xf6cd76:0x8c452b,-.185f,-.066f,.14f,.113f,.116f,.06f);
            Patch(reader?0xc18732:0x613229,-.185f,-.03f,.189f,.113f,.043f,.02f);
            Band(lemon,-.185f,-.061f,.21f,.017f,.022f,.009f);
        }else if(teacher){
            Patch(0x704130,-.113f,.287f,.13f,.058f,.011f,.008f);
            Line(milk,-.103f,.296f,.134f,-.108f,.345f,.134f,.009f);
        }
    }
    void Limbs(int i){
        int s=i*2-1;
        b=2+i;
        float w=reader||assistant?.098f:.077f;
        Form(pants,Vector3.zero,Vector3.zero,14,(-.657f,w*.9f,.075f,0,0),(-.611f,w,.083f,0,0),
            (-.478f,w*.96f,.088f,0,-.009f),(-.394f,.089f,.095f,0,.003f),
            (-.32f,.09f,.098f,0,0),(-.144f,.096f,.093f,0,0),(-.054f,.086f,.08f,0,0),(.028f,.068f,.071f,0,0));
        Band(pants,0,-.636f,0,w,.028f,.088f);

        Band(teacher?coal:milk,0,-.691f,0,.06f,.049f,.064f);
        Band(jacket,0,-.679f,0,.061f,.007f,.065f);
        int upper=teacher?0x442936:lead||rival?jacket:milk;
        Form(upper,Vector3.zero,Vector3.zero,18,(-.827f,.095f,.161f,0,.054f),(-.775f,.097f,.161f,0,.054f),
            (-.744f,.082f,.146f,0,.047f),(-.718f,.072f,.092f,0,.005f),(-.704f,.068f,.074f,0,0));
        Band(teacher?coal:0xd8d5cc,0,-.829f,.054f,.098f,.023f,.168f);
        if(!teacher){
            Band(jacket,0,-.732f,.015f,.081f,.017f,.098f);
            Oval(milk,0,-.779f,.171f,.077f,.033f,.055f);
            Line(jacket,s*.096f,-.795f,.079f,s*.086f,-.751f,.012f,.015f);
            for(int j=0;j<3;j++)Band(milk,0,-.71f-j*.01f,.091f+j*.022f,.045f,.005f,.01f);
        }
        b=6+i;
        Form(sleeve,Vector3.zero,Vector3.zero,14,(-.51f,.062f,.067f,0,0),(-.467f,.088f,.087f,0,0),
            (-.38f,.083f,.087f,0,0),(-.31f,.088f,.087f,0,0),(-.244f,.079f,.091f,0,0),
            (-.167f,.086f,.099f,0,0),(-.053f,.092f,.101f,0,0),(.023f,.077f,.081f,-s*.024f,0),(.052f,.037f,.046f,-s*.056f,0));
        Band(jacket,0,-.505f,0,.084f,.036f,.087f);
        if(!teacher)Band(milk,0,-.505f,0,.086f,.006f,.089f);
        if(monitor&&s<0){
            Band(0xe82b31,0,-.158f,0,.1f,.065f,.114f);
            for(int j=-1;j<=1;j+=2)Band(lemon,0,-.158f+j*.048f,0,.102f,.005f,.116f);
        }
        if(rival||lead)for(int j=0;j<2;j++)Band(lead?jacket:milk,0,-.145f-j*.034f,0,.094f,.009f,.106f);
        Oval(skin,0,-.586f,0,.051f,.076f,.065f);
        Oval(skin,-s*.037f,-.574f,.048f,.021f,.042f,.026f,0,-27);
    }
 }
}
}
#endif
