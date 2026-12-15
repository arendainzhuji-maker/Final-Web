import type { Metadata } from "next";
import { ServiceDetailPage, type ServiceDetail } from "@/components/ServiceDetailPage";
import { pageMeta } from "@/lib/seo";
const detail: ServiceDetail = {
  path:"/consulting",label:"Direct Mail Consulting",service:"Direct mail consulting",headline:"A better campaign starts with a better plan.",
  intro:"Not sure where to begin? We'll help you plan a direct mail campaign around your goals, audience, target communities and budget, whether you manage the rest yourself or work with us.",
  points:[
    {title:"Campaign strategy",body:"Discuss your objectives, offer, audience and preferred timing."},
    {title:"Audience & neighbourhoods",body:"Identify relevant communities and consider available household and postal-route data."},
    {title:"Budget & quantity",body:"Compare practical print quantities, materials and distribution options for your budget."},
    {title:"Distribution planning",body:"Choose suitable delivery methods and confirm route availability."},
    {title:"Creative direction",body:"Plan your message, format and call to action before artwork begins."},
    {title:"Campaign measurement",body:"Discuss response measurement, optional trackable QR codes and available delivery records."},
  ],
  steps:[{title:"Discuss your goals",body:"Share your business objectives, target area and any known budget."},{title:"Build a plan",body:"Work through the audience, materials, quantities and distribution options."},{title:"Decide your next step",body:"Use the plan independently or ask us to coordinate design, print and delivery."}],
  faqs:[{q:"Can I request planning help on its own?",a:"Yes. Tell us you need consulting only, and we will confirm the scope and price before proceeding."},{q:"Can you choose neighbourhoods for me?",a:"We can discuss your target customer and suitable neighbourhoods or eligible routes using available data. Exact coverage depends on the delivery method and project."},{q:"Do you guarantee campaign results?",a:"No. We can help plan how to measure response and review available results, but outcomes depend on the audience, offer, creative and other factors."}]
};
export const metadata: Metadata = pageMeta({title:"Direct Mail Consulting | Last Stop Mail",description:detail.intro,path:detail.path});
export default function ConsultingPage(){return <ServiceDetailPage detail={detail}/>;}
