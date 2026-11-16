from django.core.management.base import BaseCommand

from services.models import Service


SERVICE_SEED_DATA = [
    {"service_name": "Plumbing", "description": "Professional plumbing repairs, installations, and maintenance for homes and businesses."},
    {"service_name": "Electrical", "description": "Licensed electrical wiring, troubleshooting, and installation services."},
    {"service_name": "Cleaning", "description": "Residential and commercial cleaning services for homes, offices, and retail spaces."},
    {"service_name": "Landscaping", "description": "Garden design, lawn care, and outdoor beautification services."},
    {"service_name": "Painting", "description": "Interior and exterior painting for fresh look and long-lasting protection."},
    {"service_name": "Carpentry", "description": "Custom woodwork, repairs, and cabinetry solutions."},
    {"service_name": "HVAC", "description": "Heating, ventilation, and air conditioning installation and servicing."},
    {"service_name": "Roofing", "description": "Roof repair, replacement, and inspection services."},
    {"service_name": "Flooring", "description": "Installation and maintenance of hardwood, tile, vinyl, and laminate flooring."},
    {"service_name": "Masonry", "description": "Brickwork, stonework, and concrete services for structural and decorative projects."},
    {"service_name": "Pest Control", "description": "Effective treatment plans for insects, rodents, and other pests."},
    {"service_name": "Appliance Repair", "description": "Repair services for refrigerators, washing machines, ovens, and other appliances."},
    {"service_name": "Auto Repair", "description": "Vehicle maintenance, diagnostics, and repair services."},
    {"service_name": "IT Services", "description": "Technology support, setup, troubleshooting, and digital infrastructure assistance."},
    {"service_name": "Tutoring", "description": "Academic support tailored to students across multiple subjects and levels."},
    {"service_name": "Fitness Training", "description": "Personal training and fitness coaching for improved health and performance."},
    {"service_name": "Event Planning", "description": "End-to-end planning and coordination for weddings, parties, and corporate events."},
    {"service_name": "Interior Design", "description": "Space planning and styling for elegant, functional interior environments."},
    {"service_name": "Catering", "description": "Food preparation and event catering for private and professional occasions."},
    {"service_name": "Photography", "description": "Professional photo coverage for portraits, events, and commercial shoots."},
    {"service_name": "Massage Therapy", "description": "Relaxation and therapeutic massage treatments for wellness and recovery."},
    {"service_name": "Laundry Service", "description": "Convenient wash, fold, and dry-cleaning services for busy households."},
    {"service_name": "Moving Service", "description": "Packing, loading, transport, and relocation assistance."},
    {"service_name": "Security Installation", "description": "CCTV, alarm, and access-system installation for homes and businesses."},
    {"service_name": "Garden Maintenance", "description": "Regular upkeep and seasonal care for gardens and outdoor spaces."},
    {"service_name": "Waterproofing", "description": "Protective sealing and moisture-control solutions for buildings."},
    {"service_name": "Window Treatment", "description": "Curtains, blinds, and shading installation for comfort and style."},
    {"service_name": "Home Renovation", "description": "General remodeling and improvement services for residential properties."},
    {"service_name": "Pool Maintenance", "description": "Cleaning, chemical balancing, and upkeep for swimming pools."},
    {"service_name": "Solar Installation", "description": "Renewable energy setup and maintenance for efficient power generation."},
    {"service_name": "Dog Walking", "description": "Reliable dog walking and pet exercise care while owners are away."},
    {"service_name": "Pet Grooming", "description": "Bathing, grooming, and hygiene care for pets."},
    {"service_name": "Childcare", "description": "Dependable babysitting and in-home childcare support."},
    {"service_name": "Senior Care", "description": "Personal care and companionship services for elderly clients."},
    {"service_name": "Beauty Salon", "description": "Hair, nail, and beauty treatments delivered with professional care."},
    {"service_name": "Spa Service", "description": "Relaxing spa treatments including facials, scrubs, and massages."},
    {"service_name": "Mobile Mechanic", "description": "On-site vehicle diagnostics and repairs at your preferred location."},
    {"service_name": "Drone Services", "description": "Aerial photography, inspection, and mapping solutions."},
    {"service_name": "Legal Consultation", "description": "Professional legal advice and document review guidance."},
    {"service_name": "Accounting", "description": "Bookkeeping, tax planning, and financial reporting support."},
    {"service_name": "Insurance Brokerage", "description": "Policy guidance and insurance matching for personal or business needs."},
    {"service_name": "Real Estate Agent", "description": "Buying, selling, and rental support for residential and commercial property."},
    {"service_name": "Travel Planning", "description": "Itinerary design and vacation coordination for stress-free travel."},
    {"service_name": "Translation", "description": "Written and spoken translation services across languages."},
    {"service_name": "Web Development", "description": "Custom website design and frontend or backend development services."},
    {"service_name": "Graphic Design", "description": "Branding, print, and digital design creative services."},
    {"service_name": "SEO Optimization", "description": "Search visibility improvements and content performance strategies."},
    {"service_name": "Social Media Management", "description": "Content scheduling, engagement, and growth support for online brands."},
    {"service_name": "Video Editing", "description": "Professional editing and post-production for online and promotional content."},
    {"service_name": "Voiceover", "description": "Narration and voice recording services for ads, videos, and podcasts."},
    {"service_name": "Wedding DJ", "description": "Music and emcee services for memorable life events."},
    {"service_name": "Catering Delivery", "description": "Meal delivery and event food service for homes, offices, and gatherings."},
    {"service_name": "Bike Repair", "description": "Maintenance and tune-up services for bicycles and e-bikes."},
    {"service_name": "Fridge Repair", "description": "Specialized refrigerator servicing and cooling-system diagnostics."},
    {"service_name": "Generator Service", "description": "Installation and maintenance for backup power systems."},
    {"service_name": "Cabinet Installation", "description": "Kitchen and storage cabinet fitting and refinishing."},
    {"service_name": "Fence Installation", "description": "Security and boundary fencing for homes and commercial spaces."},
    {"service_name": "Glass Repair", "description": "Window and glass panel repair and replacement solutions."},
    {"service_name": "Insulation", "description": "Thermal and acoustic insulation services for energy efficiency."},
    {"service_name": "Patio Construction", "description": "Outdoor living space construction and hardscape improvements."},
    {"service_name": "Pressure Washing", "description": "Deep cleaning for driveways, decks, siding, and exterior surfaces."},
    {"service_name": "Alarm System", "description": "Security alarm installation and monitoring support."},
    {"service_name": "Sewing Service", "description": "Alteration, tailoring, and repair for garments and fabrics."},
    {"service_name": "Floristry", "description": "Bouquets, arrangements, and floral design delivery for events and occasions."},
    {"service_name": "Home Staging", "description": "Styling and presentation services to enhance property appeal."},
    {"service_name": "Car Wash", "description": "Exterior and interior vehicle cleaning services."},
    {"service_name": "Tailoring", "description": "Custom fitting and garment adjustments for a precise finish."},
    {"service_name": "Maintenance Contract", "description": "Scheduled support plans for ongoing property care and upkeep."},
]


class Command(BaseCommand):
    help = "Seed the database with a large catalog of services."

    def handle(self, *args, **options):
        created_count = 0
        updated_count = 0

        for item in SERVICE_SEED_DATA:
            service, created = Service.objects.update_or_create(
                service_name=item["service_name"],
                defaults={
                    "description": item["description"],
                    "verified": True,
                },
            )

            if created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed complete: {created_count} services created, {updated_count} services updated, total={len(SERVICE_SEED_DATA)}"
            )
        )
