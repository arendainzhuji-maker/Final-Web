/**
 * Curated imagery from each advertiser's own linked website.
 * Never imply a website stock photograph is a completed client project.
 * If a business offers no stable approved images, preserve its original ad artwork.
 */
export type BusinessWebsitePhoto = { src: string; alt: string; label: string; position?: string };
export type BusinessWebsiteMedia = { name: string; website: string; photos: BusinessWebsitePhoto[]; photoSource?: "provided" };
export const BUSINESS_WEBSITE_MEDIA: Record<string, BusinessWebsiteMedia> = {
  "fdc67c4f-b927-4236-b94a-7967944c703f": {
    "name": "The UPS Store #618",
    "website": "https://www.theupsstore.ca/618/",
    "photos": [
      {
        "src": "https://www.theupsstore.ca/618/wp-content/themes/theupsstore-local-v2/dist/images/UPS-store-home.png",
        "alt": "The UPS Store location exterior",
        "label": "Neighbourhood shipping & printing",
        "position": "center"
      },
      {
        "src": "https://www.theupsstore.ca/618/wp-content/uploads/sites/984/2023/03/Packing-Hero-Banner.png",
        "alt": "Packing and shipping supplies pictured on The UPS Store website",
        "label": "Packing services",
        "position": "center"
      },
      {
        "src": "https://www.theupsstore.ca/618/wp-content/uploads/sites/984/2023/03/Printing-Hero-Banner.png",
        "alt": "Printing services pictured on The UPS Store website",
        "label": "Printing services",
        "position": "center"
      }
    ]
  },
  "3bd18079-bb60-450d-8f12-566a84264dae": {
    "name": "Radiance by Chloe",
    "website": "https://radiancebychloe.ca/",
    "photos": [
      {
        "src": "https://radiancebychloe.ca/wp-content/uploads/2025/01/ipl-treatments.webp",
        "alt": "Radiance by Chloe IPL aesthetic treatment imagery",
        "label": "IPL skin treatments",
        "position": "center"
      },
      {
        "src": "https://radiancebychloe.ca/wp-content/uploads/2025/01/Welcome-Woman-tablet.webp",
        "alt": "Wellness imagery featured on Radiance by Chloe's website",
        "label": "Personalized skincare",
        "position": "center"
      },
      {
        "src": "https://radiancebychloe.ca/wp-content/uploads/2025/04/iStock-1501909642-copy.webp",
        "alt": "Aesthetic skincare imagery from Radiance by Chloe's website",
        "label": "Skincare treatments",
        "position": "center"
      }
    ]
  },
  "9c696b28-4bf8-4bcd-bb2f-0da06d1d4ca5": {
    "name": "Glemerous Homes",
    "website": "https://glemeroushomes.ca/",
    "photos": [
      {
        "src": "https://iss-cdn.myrealpage.com/Usg788KdONZf4tg5hXjmssrmPSQL7VyKW_ASjVv17iI/rs:auto:0:0:0/g:sm/aHR0cDovL3MzLmFtYXpvbmF3cy5jb20vbXJwLWxpc3RpbmdzLzAvMi8xLzEwOTQ3OTEyMC8zZmE5MzM5ZWIwMDIyMWYxNThmOTI2ZTg2ZjY4NWM5NC5qcGVn",
        "alt": "Residence featured on Glemerous Homes' property listings",
        "label": "Residential listings",
        "position": "center"
      },
      {
        "src": "https://iss-cdn.myrealpage.com/-sJvgRGRcn9FIeXxWUramQAublAxJYKGD-o4PrPtWIE/rs:auto:0:0:0/g:sm/aHR0cDovL3MzLmFtYXpvbmF3cy5jb20vbXJwLWxpc3RpbmdzLzIvNy8xLzEwOTMwMzE3Mi8wMTM4ZTJkYmMyMWJhMjQ4OTVjNGNiZTAyMTA1MjA3NS5qcGVn",
        "alt": "Home featured on Glemerous Homes' property listings",
        "label": "Homes in the Edmonton area",
        "position": "center"
      },
      {
        "src": "https://iss-cdn.myrealpage.com/w45dPpY_ox03hbyrmTxkw-ZHJaTzR2-UKtf2PBSZtNQ/rs:auto:0:0:0/g:sm/aHR0cDovL3MzLmFtYXpvbmF3cy5jb20vbXJwLWxpc3RpbmdzLzYvNy80LzEwOTE2OTQ3Ni80ZjdjOWM2MzEzNWJkMDdkNzZiNGZmNWZjMjQ1MGQ1ZC5qcGVn",
        "alt": "Property featured on Glemerous Homes' listings",
        "label": "Browse local properties",
        "position": "center"
      }
    ]
  },
  "94114628-deb8-4d65-981f-1dfaeb9e7c82": {
    "name": "Galaxy Painting Ltd.",
    "website": "https://www.facebook.com/galaxypaintingltd/",
    "photoSource": "provided",
    "photos": [{
      "src": "/images/businesses/galaxy-painting/green-feature-wall.webp",
      "alt": "Interior feature wall with floor-to-ceiling dark green decorative paneling",
      "label": "Dark green feature wall",
      "position": "center 54%"
    }]
  },
  "45357476-15a1-4c0d-b237-ec1fea128a03": {
    "name": "Lach Construction",
    "website": "https://lachconstruction.com/",
    "photos": [
      {
        "src": "https://lachconstruction.com/wp-content/uploads/2025/10/D85_7844.jpg",
        "alt": "Residential renovation photography from Lach Construction's website",
        "label": "Home renovations",
        "position": "center"
      },
      {
        "src": "https://lachconstruction.com/wp-content/uploads/2025/10/D85_7851.jpg",
        "alt": "Renovation project photograph from Lach Construction",
        "label": "Project details",
        "position": "center"
      },
      {
        "src": "https://lachconstruction.com/wp-content/uploads/2023/10/20231013_134220-1.jpg",
        "alt": "Residential work featured on Lach Construction's website",
        "label": "Residential construction",
        "position": "center"
      }
    ]
  },
  "2ab899ff-9840-407a-8a17-ed603cef4e33": {
    "name": "Surface Society Epoxy Coatings",
    "website": "https://surfacesociety.ca/",
    "photos": [
      {
        "src": "https://surfacesociety.ca/assets/img/photos/hero.jpg",
        "alt": "Charcoal marble metallic epoxy floor by Surface Society",
        "label": "Metallic epoxy floors",
        "position": "center 65%"
      },
      {
        "src": "https://surfacesociety.ca/assets/img/photos/service-garage.jpg",
        "alt": "Garage decorative flake epoxy floor by Surface Society",
        "label": "Garage floor coatings",
        "position": "center 70%"
      },
      {
        "src": "https://surfacesociety.ca/assets/img/photos/gallery-03.jpg",
        "alt": "Commercial epoxy shop floor by Surface Society",
        "label": "Commercial floor coatings"
      }
    ]
  },
  "c701bf3e-b3fe-41e8-a571-5ba26375ace4": {
    "name": "Pro West Solar Systems",
    "website": "https://prowestsolar.ca/",
    "photos": [
      {
        "src": "https://prowestsolar.ca/wp-content/uploads/2025/06/1-scaled.jpg",
        "alt": "Solar panel installation featured on Pro West Solar's website",
        "label": "Solar installation",
        "position": "center"
      },
      {
        "src": "https://prowestsolar.ca/wp-content/uploads/2025/06/2-scaled.jpg",
        "alt": "Solar installation photograph from Pro West Solar Systems",
        "label": "Residential solar projects",
        "position": "center"
      },
      {
        "src": "https://prowestsolar.ca/wp-content/uploads/2023/07/Solar-Panels-Edmonton-1.jpeg",
        "alt": "Solar panels featured on Pro West Solar's website",
        "label": "Renewable energy systems",
        "position": "center"
      }
    ]
  },
  "4763daba-6f72-4899-a42f-f13eb41cee6b": {
    "name": "Paradise Heating & Cooling Ltd.",
    "website": "https://www.paradiseheating.ca/",
    "photos": [
      {
        "src": "https://irp.cdn-website.com/c089eee1/dms3rep/multi/opt/pexels-photo-13356826-1920w.jpeg",
        "alt": "Heating and cooling service imagery featured on Paradise Heating's website",
        "label": "Home comfort services",
        "position": "center"
      },
      {
        "src": "https://irp.cdn-website.com/md/pexels/dms3rep/multi/opt/4k-video-alberta-skyline-blue-hour-calm-city-36321887.v2.0000000-1920w.jpg",
        "alt": "Edmonton city skyline pictured on Paradise Heating's website",
        "label": "Serving Edmonton & area",
        "position": "center"
      }
    ]
  },
  "ee6b3530-ab7f-4f85-8c58-395a7b8852a0": {
    "name": "Horizon Exterior Lighting",
    "website": "https://www.horizon-exteriors.com/",
    "photos": [
      {
        "src": "https://cdn.prod.website-files.com/6ac68bdcfb75b2b6e4ab4863/6ac97b82d49f92a27be884d7_hz-slider-lit-hd.webp",
        "alt": "Home illuminated by permanent Horizon exterior roofline lights",
        "label": "Permanent home lighting",
        "position": "center"
      },
      {
        "src": "https://cdn.prod.website-files.com/6ac68bdcfb75b2b6e4ab4863/6ac6f8c08c6212525888ab59_DJI_20260505215231_0016_D.webp",
        "alt": "Aerial drone photo of Horizon roofline lighting on an Edmonton home",
        "label": "Edmonton LED lighting",
        "position": "center"
      },
      {
        "src": "https://cdn.prod.website-files.com/6ac68bdcfb75b2b6e4ab4863/6ac6f8c094ee58aa9bc58a85_DJI_20260505214545_0012_D.webp",
        "alt": "Exterior LED lighting on a Sherwood Park home",
        "label": "Outdoor lighting",
        "position": "center"
      }
    ]
  },
  "ddb60928-ed3e-46be-88cb-251950a8cef7": {
    "name": "BalaiCare Inc.",
    "website": "https://balaicare.ca/",
    "photos": [
      {
        "src": "https://balaicare.ca/airo-assets/images/pages/senior-living/balai-uno-exterior",
        "alt": "Exterior of Balai Uno, a supported-living residence featured on BalaiCare's website",
        "label": "Balai Uno supported living",
        "position": "center"
      },
      {
        "src": "https://balaicare.ca/airo-assets/images/pages/home/hero",
        "alt": "Home care and family support imagery from BalaiCare",
        "label": "Nurse-led home care",
        "position": "center"
      },
      {
        "src": "https://balaicare.ca/airo-assets/images/pages/disability-support/hero",
        "alt": "Family support imagery featured on BalaiCare's website",
        "label": "Family support services",
        "position": "center"
      }
    ]
  },
  "759389e4-1119-4e5c-a7c7-3a75b6d89f22": {
    "name": "Mighty Clean Ducts Ltd.",
    "website": "https://www.mightycleanducts.com/",
    "photos": [
      {
        "src": "https://www.mightycleanducts.com/wp-content/uploads/2013/06/about_mightycleanducts.jpg",
        "alt": "Mighty Clean Ducts service image from the business website",
        "label": "Duct and furnace cleaning",
        "position": "center"
      }
    ]
  },
  "1d3a1ead-0999-472c-8274-9b96fd6740b7": {
    "name": "Elevate Perspectives",
    "website": "https://elevateperspectives.com/",
    "photos": [
      {
        "src": "https://img1.wsimg.com/isteam/ip/3593dc12-6b8d-4451-9bab-f1be55a0edb8/IMG_6066.jpeg",
        "alt": "Photography sample featured on Elevate Perspectives' official website",
        "label": "Photography and creative media",
        "position": "center"
      }
    ]
  }
};
export function getBusinessWebsiteMedia(id: string): BusinessWebsiteMedia | undefined {
  return BUSINESS_WEBSITE_MEDIA[id];
}
