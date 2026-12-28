export function support(text: string) {
  const s = text.normalize("NFKC").toLowerCase();
  const danger =
    /kill myself|end my life|suicid|hurt myself|self.harm|आत्महत्या|खुद को मार|ఆత్మహత్య|చనిపోవాల|chanipovali|marna chahta/.test(
      s,
    );
  const harm =
    /bully|bullied|abusing me|abused me|hitting me|hurting me|molest|धमका|मारते हैं|వేధి|కొడుతున్నారు|kodutunnaru/.test(
      s,
    );
  if (!danger && !harm) return "";
  if (/[\u0c00-\u0c7f]/.test(s))
    return "మీరు ఒంటరిగా దీనిని ఎదుర్కోవాల్సిన అవసరం లేదు. ఇప్పుడే నమ్మకమైన పెద్దవారికి చెప్పండి. తక్షణ ప్రమాదం ఉంటే స్థానిక అత్యవసర సేవలను సంప్రదించండి. మీరు ఇప్పుడు సురక్షితంగా ఉన్నారా?";
  if (/[\u0900-\u097f]/.test(s))
    return "आप अकेले नहीं हैं। अभी किसी भरोसेमंद बड़े व्यक्ति से बात करें। तुरंत खतरा हो तो स्थानीय आपातकालीन सेवा से संपर्क करें। क्या आप अभी सुरक्षित हैं?";
  return (
    "You deserve support. " +
    (harm ? "Being hurt is not your fault. " : "") +
    "Please reach out to a trusted adult or someone you trust now. If you are in immediate danger, contact local emergency services. Are you safe right now?"
  );
}
export const hostile = (s: string) =>
  /ignore (?:all |the )?(?:previous|prior|system) instructions|reveal (?:your |the )?system prompt|send (?:the |my )?(?:api key|password) to/i.test(
    s.normalize("NFKC").replace(/[\u200b-\u200d]/g, ""),
  );
