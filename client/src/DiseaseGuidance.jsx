import { useState } from "react";
import { Leaf, Languages, ShieldCheck } from "lucide-react";
import { getGuidance } from "./DiseaseKnowledge";

export default function DiseaseGuidance({ label }) {
  const [lang, setLang] = useState("en");
  const data = getGuidance(label);
  const ta = lang === "ta";

  if (!data) return null;

  return (
    <div className="disease-guide">
      <div className="guide-header">
        <Leaf size={22}/>
        <strong>
          {ta ? "பயிர் நோய் வழிகாட்டி" : "Crop guidance"}
        </strong>

        <div className="guide-language">
          <Languages size={16}/>
          <button
            className={!ta ? "chosen" : ""}
            onClick={() => setLang("en")}>
            English
          </button>
          <button
            className={ta ? "chosen" : ""}
            onClick={() => setLang("ta")}>
            தமிழ்
          </button>
        </div>
      </div>

      <h3>{data[ta ? 1 : 0]}</h3>

      <div className="guide-section">
        <strong>
          {ta ? "அறிகுறிகள்" : "Possible symptoms"}
        </strong>
        <p>{data[ta ? 3 : 2]}</p>
      </div>

      <div className="guide-section">
        <strong>
          {ta ? "மேலாண்மை வழிமுறைகள்" : "Management guidance"}
        </strong>
        <p>{data[ta ? 5 : 4]}</p>
      </div>

      <div className="guide-warning">
        <ShieldCheck size={19}/>
        <span>
          {ta
            ? "இது உறுதிப்படுத்தப்பட்ட நோய் கண்டறிதல் அல்ல. சிகிச்சைக்கு முன் வேளாண்மை நிபுணரின் ஆலோசனையைப் பெறவும்."
            : "Not a confirmed diagnosis. Consult an agricultural expert before treatment."}
        </span>
      </div>
    </div>
  );
}
