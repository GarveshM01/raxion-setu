import "dotenv/config";
import mongoose from "mongoose";
import { Beneficiary, connectDatabase } from "./models.js";

const names = [
  ["Seema Devi", "सीमा देवी", 5], ["Rajesh Kumar", "राजेश कुमार", 4], ["Mohit Verma", "मोहित वर्मा", 3],
  ["Kavita Bai", "कविता बाई", 6], ["Imran Khan", "इमरान खान", 4], ["Sunita Devi", "सुनीता देवी", 5],
  ["Aarav Sharma", "आरव शर्मा", 3], ["Pooja Yadav", "पूजा यादव", 4], ["Ramesh Patel", "रमेश पटेल", 6],
  ["Kamla Bai", "कमला बाई", 2], ["Meena Joshi", "मीना जोशी", 5], ["Dinesh Singh", "दिनेश सिंह", 4],
];
const fpsNames = ["शांति नगर", "सदर बाज़ार", "नेहरू नगर", "लेक व्यू"];
const fpsLocations = ["वार्ड 12, भोपाल", "वार्ड 4, इंदौर", "वार्ड 9, ग्वालियर", "वार्ड 16, जबलपुर"];

const beneficiaries = names.map(([en, hi, familyCount], index) => ({
  id: `BEN-${String(index + 1).padStart(3, "0")}`,
  cardNo: `MP-45-${String(1234 + index).padStart(4, "0")}-${String(5678 + index).padStart(4, "0")}`,
  mobile: `987654${String(3210 + index).padStart(4, "0")}`,
  name: { en, hi },
  categoryKey: "priorityHousehold",
  familyCount,
  familyMembers: [
    { name: hi, relKey: "self", age: 30 + index, ekyc: "ekycVerified" },
    { name: index % 2 ? "राकेश कुमार" : "सुनीता देवी", relKey: "spouse", age: 29 + index, ekyc: "ekycVerified" },
    { name: "आरव शर्मा", relKey: "son", age: 12, ekyc: index % 3 ? "ekycVerified" : "ekycPending" },
  ].slice(0, familyCount),
  fps: {
    code: `FPS-${102 + (index % 4)}`,
    name: fpsNames[index % 4],
    location: fpsLocations[index % 4],
  },
  entitlement: { wheat: "5 kg", rice: "5 kg", sugar: "1 kg", kerosene: "2 L" },
  history: [
    { month: "नवंबर 2026", token: `A${String(89 + index).padStart(3, "0")}`, status: "completed", date: `${14 - (index % 5)} नवंबर 2026`, shop: `FPS-${102 + (index % 4)} · ${fpsNames[index % 4]}`, txnId: `TXN-202611${14 - (index % 5)}-${89 + index}` },
    { month: "अक्टूबर 2026", token: `A${String(52 + index).padStart(3, "0")}`, status: "completed", date: `${12 - (index % 4)} अक्टूबर 2026`, shop: `FPS-${102 + (index % 4)} · ${fpsNames[index % 4]}`, txnId: `TXN-202610${12 - (index % 4)}-${52 + index}` },
  ],
  notifications: [
    { icon: "bell", title: { en: "Monthly entitlement available", hi: "मासिक खाद्यान्न पात्रता उपलब्ध" }, body: { en: "December 2026 entitlement is ready.", hi: "दिसंबर 2026 का खाद्यान्न आवंटन उपलब्ध है।" } },
  ],
}));

try {
  await connectDatabase();
  await Beneficiary.bulkWrite(beneficiaries.map((beneficiary) => ({
    updateOne: {
      filter: { id: beneficiary.id },
      update: { $set: beneficiary },
      upsert: true,
    },
  })), { ordered: true });
  console.log(`Seeded ${beneficiaries.length} beneficiaries.`);
} finally {
  await mongoose.disconnect();
}
