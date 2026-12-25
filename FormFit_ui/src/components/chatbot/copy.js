export const strings = {
  en: {
    clear:'Clear chat', minimize:'Minimize chat', close:'Close chat', log:'Conversation',
    welcome:'Hi! I can help you choose a FormFit tool, check a file limit or find an exam guide. What are you working on?',
    ask:'Ask about FormFit', send:'Send question', stop:'Stop response', loading:'Checking FormFit guides…',
    notice:'Please do not share passwords, ID numbers or sensitive documents.', privacy:'Privacy',
    copy:'Copy response', copied:'Copied', manual:'Select the text to copy it.',
    contact:"Couldn't find the answer? Contact the FormFit team.",
    limit:'Too many requests. Wait a minute before trying again.', error:'Chat service unavailable. Using local help when possible.', retry:'Retry',
    home:['What can FormFit do?','How to compress an image?','Are my documents safe?','How to prepare an exam photo?'],
    image:['How do I use this tool?','Which image formats are supported?','Why is my output file too large?'],
    pdf:['How does this PDF tool work?','Are my PDFs uploaded anywhere?','Why is my PDF not downloading?'],
    exam:['How do I prepare my application photo?','How do I resize my signature?','Where can I verify official requirements?'],
  },
  hi: {
    clear:'चैट साफ़ करें', minimize:'चैट छोटी करें', close:'चैट बंद करें', log:'बातचीत',
    welcome:'नमस्ते! मैं FormFit के टूल चुनने, फ़ाइल की सीमा जाँचने और परीक्षा गाइड ढूँढने में मदद कर सकता हूँ। आपको क्या करना है?',
    ask:'FormFit के बारे में पूछें', send:'सवाल भेजें', stop:'जवाब रोकें', loading:'गाइड देख रहे हैं…',
    notice:'पासवर्ड, पहचान संख्या या संवेदनशील दस्तावेज़ साझा न करें।', privacy:'गोपनीयता',
    copy:'जवाब कॉपी करें', copied:'कॉपी हो गया', manual:'कॉपी करने के लिए टेक्स्ट चुनें।',
    contact:'जवाब नहीं मिला? FormFit टीम से संपर्क करें।',
    limit:'बहुत अधिक अनुरोध हैं। एक मिनट बाद कोशिश करें।', error:'चैट सेवा उपलब्ध नहीं है। जहाँ संभव है, स्थानीय सहायता दिखाई गई है।', retry:'फिर कोशिश करें',
    home:['FormFit क्या कर सकता है?','इमेज कैसे कंप्रेस करें?','क्या मेरे दस्तावेज़ सुरक्षित हैं?','परीक्षा की फ़ोटो कैसे तैयार करें?'],
    image:['इस टूल का उपयोग कैसे करें?','कौन से इमेज फ़ॉर्मेट समर्थित हैं?','फ़ाइल अभी भी बड़ी क्यों है?'],
    pdf:['यह PDF टूल कैसे काम करता है?','क्या मेरी PDF सर्वर पर अपलोड होती है?','PDF डाउनलोड क्यों नहीं हो रही है?'],
    exam:['आवेदन की फ़ोटो कैसे तैयार करें?','हस्ताक्षर का आकार कैसे बदलें?','आधिकारिक नियम कहाँ जाँचें?'],
  },
};
export function suggestions(page,path,lang) {
  const copy=strings[lang];
  if (page.exam || path.startsWith('/exam-') || page.category==='exam') return copy.exam;
  return page.status==='available' ? copy[page.category] : copy.home;
}
