import type { Metadata } from "next";
import { ServiceDetailPage, type ServiceDetail } from "@/components/ServiceDetailPage";
import { pageMeta } from "@/lib/seo";
const detail: ServiceDetail = {
  path:"/design",label:"Design Services",service:"Design services",headline:"Make your message worth a second look.",
  intro:"Professional, print-ready design for direct mail and promotional materials. Start with your idea, existing artwork or brand assets and we'll help turn them into a clear, compelling piece.",
  image:"/images/service-design.webp",imageAlt:"Illustrative image of a designer preparing promotional artwork at a workstation",imageCaption:"Illustrative design workspace, not a client project sample.",
  points:[
    {title:"Postcards & flyers",body:"Artwork built around your message, audience and call to action."},
    {title:"Door hangers",body:"Purpose-designed layouts for this distinct print format."},
    {title:"Brochures",body:"Organize your services and story into an easy-to-read printed piece."},
    {title:"Promotional mailers",body:"Create campaign artwork using your branding, offer and supplied photography."},
    {title:"Print preparation",body:"Prepare the approved files for the agreed dimensions and printer specifications."},
    {title:"Creative assistance",body:"Discuss your headline, information hierarchy, and optional QR code placement."},
  ],
  steps:[{title:"Share your brief",body:"Tell us your offer, format, brand assets and intended audience."},{title:"Review your artwork",body:"We prepare the design and coordinate revisions within the agreed scope."},{title:"Prepare for print",body:"Approve your design and receive the agreed print-ready deliverables, or ask us to coordinate production."}],
  faqs:[{q:"Can I hire you for design only?",a:"Yes. We can quote design separately or include it as part of a printing or mailing project."},{q:"What if I already have artwork?",a:"Tell us what you have. We can discuss print preparation or changes, or move directly to printing if the files meet the printer's requirements."},{q:"Can you include my logo and photos?",a:"Yes. Supply your approved brand assets, photography and copy. We will confirm the design requirements and file specifications with you."}]
};
export const metadata: Metadata = pageMeta({title:"Direct Mail & Print Design Services | Last Stop Mail",description:detail.intro,path:detail.path});
export default function DesignPage(){return <ServiceDetailPage detail={detail}/>;}
