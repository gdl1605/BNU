using UnityEngine;

namespace Jingshi
{
    public sealed partial class OperatorRig
    {
        // Portrait origin is 1.34 m above the sole. Negative Z faces the portrait camera.
        public void FullBody(Transform root,Operator role)
        {
            OperatorLegs(role);
            OperatorTorso(role);
            OperatorHead(role);
            OperatorSleeves(role);
            Bake(root);
            surface.shader=Resources.Load<Shader>("Studio");
        }

        // Field joints face positive Z. Bake the same helmet and vest in joint space.
        public void FieldUniform(Transform joint,Operator role,bool helmet)
        {
            if(helmet)OperatorHead(role);else OperatorTorso(role);
            float offset=helmet?-.18f:.40f;
            for(int i=0;i<vertices.Count;i++)
            {
                Vector3 p=vertices[i];
                vertices[i]=new Vector3(-p.x,p.y+offset,-p.z);
            }
            RivalFinish(joint);
        }
    }
}
