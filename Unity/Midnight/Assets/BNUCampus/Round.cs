using System;
using System.Collections.Generic;

namespace Bnu
{
    public enum Course { Math, Biology, Education, English, AI, Astronomy }
    public enum Mode { Walk, Lesson, Forced, Lecture, Escaped, LockedOut, Dead }
    public enum Rank { Monitor, Assistant, Teacher }

    // Wall-clock seconds drive attendance. The campus clock scales six hours to twenty minutes.
    public sealed class Round
    {
        public static readonly string[] Names = {"数学分析","生物学","教育学","英语","人工智能","天文学"};
        public static readonly string[] Skills = {"眩晕瘫坐","十万美金","言传身教","最好的 Claude 使用者","AI 系统","夜观天象"};
        public static readonly string[] Rooms = {"教二楼","教四楼","教八楼","教十楼"};
        public static readonly int[] Starts = {1080,1115,1150,1185,1220,1255};
        public const int Start=1080, ClassMinutes=30;
        public const int Night = 1290, Close = 1440;
        public const double Duration = 1200, NightAt=(Night-Start)*Duration/(Close-Start);
        public readonly int[] Identity = new int[Starts.Length];
        public readonly Course[,] Schedule = new Course[Starts.Length,4];
        public int[,] Attendance = new int[Starts.Length,4];
        public readonly int[] Level = new int[6];
        public readonly HashSet<int> Papers = new HashSet<int>();
        public double Seconds { get; private set; }
        public int Minute => Start + (int)(Seconds * (Close-Start) / Duration);
        public int Slot {
            get {
                for(int i=0;i<Starts.Length;i++)
                    if(Minute>=Starts[i] && Minute<Starts[i]+ClassMinutes) return i;
                return -1;
            }
        }
        public bool IsNight => Minute>=Night;
        public Mode State {get; private set;}
        public bool Finished => State>=Mode.Escaped;
        public int Room {get; private set;}
        public Course Subject {get; private set;}
        public float Remaining {get; private set;}
        public float Length {get; private set;}
        public bool Admin;
        public int Tokens, Boost;
        public string Reason;
        public static bool Strong(Course c) => c<=Course.Education;
        public static string Clock(int m) => (m/60).ToString("00")+":"+(m%60).ToString("00");
        public readonly int Seed;
        public Round(int seed,int identity=0) {
            Seed=seed;
            var rng = new Random(seed);
            var order = new[] {0,1,2,3,4,5};
            // Four offerings per course, no duplicates in one slot.
            Shuffle(order,rng);
            for(int i=0;i<Starts.Length;i++) {
                var row = new int[4];
                for(int j=0;j<4;j++) row[j]=order[(i*4+j)%6];
                Shuffle(row,rng);
                for(int j=0;j<4;j++) Schedule[i,j]=(Course)row[j];
                Identity[i]=rng.Next(4);
            }
            if(identity!=0){
                rng=new Random(seed^identity);
                for(int i=0;i<Identity.Length;i++)Identity[i]=rng.Next(4);
            }
            Identity[rng.Next(1,Starts.Length)]=-1;
        }
        static void Shuffle(int[] a,Random r) {
            for(int i=a.Length-1;i>0;i--) {int j=r.Next(i+1);int t=a[i];a[i]=a[j];a[j]=t;}
        }
        public string Enroll(int room) {
            int slot=Slot;
            if(State!=Mode.Walk || slot<0 || room<0 || room>=4) return "当前没有课程";
            Course c=Schedule[slot,room];
            if(Level[(int)c]>=2) return "本局已修完这门课";
            if(Attendance[slot,room]>=6) return "本场已满，请查下一场";
            Attendance[slot,room]++;
            Begin(Mode.Lesson,room,10,"主动听课");
            return null;
        }
        public void Catch(Rank rank) {
            if (State!=Mode.Walk || IsNight) return;
            int location=Slot<0 ? -1 : Identity[Slot];
            string by=rank==Rank.Teacher?"班主任":rank==Rank.Assistant?"助教":"班委";
            Begin(location<0 ? Mode.Lecture:Mode.Forced,location,
                rank==Rank.Teacher?60:rank==Rank.Assistant?30:15,by+" 抓到了你");
        }
        void Begin(Mode mode,int room,float length,string why) {
            State=mode;Room=room;Reason=why;
            if(room>=0) Subject=Schedule[Slot,room];
            Remaining=Length=length;
        }
        public void Tick(float dt) {
            Seconds=Math.Min(Duration,Seconds+dt);
            if(Finished) return;
            if(Seconds>=Duration){State=Mode.LockedOut;return;}
            if(State==Mode.Walk)return;
            Remaining=Math.Max(0,Remaining-dt);
            if(Remaining>0)return;
            if(State==Mode.Lesson) {
                Level[(int)Subject]=2;
                if(Subject==Course.AI) Tokens+=10;
            }
            State=Mode.Walk;
        }
        public bool Escape() {
            if(State!=Mode.Walk || !IsNight || Minute>=Close)return false;
            State=Mode.Escaped;return true;
        }
        public void Kill() { if(State==Mode.Walk)State=Mode.Dead; }
        public void Revive(){if(State==Mode.Dead && Minute<Close)State=Mode.Walk;}
        internal void Restore(double clock,Mode state,int room,Course subject,float remaining,float length){
            Seconds=clock;State=state;Room=room;Subject=subject;Remaining=remaining;Length=length;
        }
    }
}
