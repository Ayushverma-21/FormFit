"""Safe development seed data for FormFit categories, exams, presets, tools, and settings.

Usage:
    python -m scripts.seed_data
"""
import asyncio
from datetime import date, datetime, timezone

from sqlalchemy import select

from app.db.session import AsyncSessionLocal
from app.models.content import AdvertisementSlot, SeoMetadata, SiteSetting
from app.models.exam import (
    DocumentRequirement,
    ExamCategory,
    Examination,
    ExamNotification,
)
from app.models.tool import Tool


CATEGORIES = [
    ("SSC", "ssc", "Staff Selection Commission examinations (CGL, CHSL, MTS, GD).", "Award"),
    ("Railways (RRB)", "rrb", "Railway Recruitment Board examinations (NTPC, Group D, ALP).", "Train"),
    ("UPSC & Defence", "upsc-defence", "UPSC Civil Services, NDA, and CDS examinations.", "Shield"),
    ("Banking", "banking", "IBPS PO/Clerk and SBI recruitment applications.", "Landmark"),
    ("State Police & PSC", "state-exams", "UP Police, UPSSSC PET, and UPPSC examinations.", "ShieldCheck"),
    ("Entrance & Teaching", "entrance", "JEE Main, NEET UG, CUET, GATE, and CTET portals.", "GraduationCap"),
    ("Scholarships & Others", "scholarships", "National/state scholarship portals and general applications.", "FileText"),
]

EXAMS = [
    ("ssc", "SSC CGL", "ssc-cgl", "Staff Selection Commission", "https://ssc.gov.in"),
    ("ssc", "SSC CHSL", "ssc-chsl", "Staff Selection Commission", "https://ssc.gov.in"),
    ("ssc", "SSC MTS", "ssc-mts", "Staff Selection Commission", "https://ssc.gov.in"),
    ("ssc", "SSC GD Constable", "ssc-gd", "Staff Selection Commission", "https://ssc.gov.in"),
    ("rrb", "RRB NTPC", "rrb-ntpc", "Railway Recruitment Board", "https://www.rrbcdg.gov.in"),
    ("rrb", "RRB Group D", "rrb-group-d", "Railway Recruitment Board", "https://www.rrbcdg.gov.in"),
    ("rrb", "RRB ALP", "rrb-alp", "Railway Recruitment Board", "https://www.rrbcdg.gov.in"),
    ("upsc-defence", "UPSC Civil Services", "upsc", "Union Public Service Commission", "https://upsc.gov.in"),
    ("upsc-defence", "UPSC NDA", "nda", "Union Public Service Commission", "https://upsc.gov.in"),
    ("upsc-defence", "UPSC CDS", "cds", "Union Public Service Commission", "https://upsc.gov.in"),
    ("banking", "IBPS PO / Clerk", "ibps", "Institute of Banking Personnel Selection", "https://www.ibps.in"),
    ("banking", "SBI PO / Clerk", "sbi", "State Bank of India", "https://sbi.co.in/careers"),
    ("state-exams", "UP Police Constable", "up-police", "UPPRPB", "https://uppbpb.gov.in"),
    ("state-exams", "UPSSSC PET", "upsssc-pet", "UP Subordinate Services Selection Commission", "https://upsssc.gov.in"),
    ("state-exams", "UPPSC PCS", "uppsc", "Uttar Pradesh Public Service Commission", "https://uppsc.up.nic.in"),
    ("entrance", "JEE Main", "jee", "National Testing Agency", "https://jeemain.nta.nic.in"),
    ("entrance", "NEET UG", "neet", "National Testing Agency", "https://neet.nta.nic.in"),
    ("entrance", "CUET UG", "cuet", "National Testing Agency", "https://cuet.nta.nic.in"),
    ("entrance", "GATE", "gate", "GATE Organizing Institute", "https://gate2025.iitr.ac.in"),
    ("entrance", "CTET", "ctet", "CBSE", "https://ctet.nic.in"),
    ("scholarships", "Scholarships Portal", "scholarships", "National / State Scholarship Portals", "https://scholarships.gov.in"),
    ("scholarships", "Other Applications", "other-applications", "General Online Forms", "https://www.india.gov.in"),
]

TOOLS = [
    ("Photo Resizer", "photo-resizer", "image", "Resize photos by pixels, cm, inch, DPI, and target KB.", True),
    ("Signature Resizer", "signature-resizer", "image", "Crop margins and resize scanned signatures cleanly.", True),
    ("Image Compressor", "image-compressor", "image", "Compress JPG, PNG, and WebP images to target KB.", True),
    ("Passport Photo Maker", "passport-photo-maker", "image", "Create passport-size photos and A4/4x6 sheets.", True),
    ("Image Cropper", "image-cropper", "image", "Crop images freely or with locked aspect ratios.", True),
    ("Background Remover", "background-remover", "image", "Remove or replace photo backgrounds in your browser.", True),
    ("JPG to PDF", "jpg-to-pdf", "pdf", "Convert JPG images to clean PDF documents.", True),
    ("PDF Compressor", "pdf-compressor", "pdf", "Optimize and reduce PDF size locally.", True),
    ("Resize Image to 10 KB", "resize-image-to-10kb", "image", "Resize and compress image under 10 KB.", False),
    ("Resize Image to 20 KB", "resize-image-to-20kb", "image", "Resize and compress image under 20 KB.", False),
    ("Resize Image to 50 KB", "resize-image-to-50kb", "image", "Resize and compress image under 50 KB.", False),
    ("Resize Image to 100 KB", "resize-image-to-100kb", "image", "Resize and compress image under 100 KB.", False),
    ("Resize Image to 200 KB", "resize-image-to-200kb", "image", "Resize and compress image under 200 KB.", False),
    ("Government Exam Toolkit", "exam-photo-resizer", "exam", "Load verified exam presets and validate files.", False),
]


async def seed_database() -> None:
    async with AsyncSessionLocal() as session:
        cat_map = {}
        for name, slug, desc, icon in CATEGORIES:
            existing = (
                await session.execute(select(ExamCategory).where(ExamCategory.slug == slug))
            ).scalar_one_or_none()
            if not existing:
                existing = ExamCategory(name=name, slug=slug, description=desc, icon=icon, is_active=True)
                session.add(existing)
                await session.flush()
            cat_map[slug] = existing

        exam_map = {}
        for cat_slug, name, slug, org, site in EXAMS:
            existing = (
                await session.execute(select(Examination).where(Examination.slug == slug))
            ).scalar_one_or_none()
            if not existing:
                existing = Examination(
                    category_id=cat_map[cat_slug].id,
                    name=name,
                    slug=slug,
                    organization=org,
                    official_website=None,
                    description=f"Application category for {name}; requirements must be independently verified.",
                    is_active=True,
                )
                session.add(existing)
                await session.flush()
            exam_map[slug] = existing

        # No notification or document rules are seeded without verified source evidence.
        # Reviewers create draft notifications and requirements through the admin workflow.

        for name, slug, cat, desc, featured in TOOLS:
            existing_tool = (
                await session.execute(select(Tool).where(Tool.slug == slug))
            ).scalar_one_or_none()
            if not existing_tool:
                session.add(
                    Tool(
                        name=name,
                        slug=slug,
                        category=cat,
                        description=desc,
                        is_featured=featured,
                        is_active=False,
                    )
                )

        default_settings = [
            ("ads_enabled", {"enabled": False}),
            ("announcement", {"text": None}),
            ("support_email", {"email": None}),
        ]
        for key, val in default_settings:
            existing_setting = (
                await session.execute(select(SiteSetting).where(SiteSetting.setting_key == key))
            ).scalar_one_or_none()
            if not existing_setting:
                session.add(SiteSetting(setting_key=key, setting_value=val))

        default_ads = [
            ("home_below_hero", "home-hero-bottom", None, False),
            ("tool_sidebar", "tool-sidebar", None, False),
            ("tool_below_results", "tool-results-bottom", None, False),
            ("global_footer_top", "footer-top", None, False),
        ]
        for slot_name, loc, pid, active in default_ads:
            existing_ad = (
                await session.execute(
                    select(AdvertisementSlot).where(AdvertisementSlot.slot_name == slot_name)
                )
            ).scalar_one_or_none()
            if not existing_ad:
                session.add(
                    AdvertisementSlot(
                        slot_name=slot_name,
                        page_location=loc,
                        provider_slot_id=pid,
                        is_active=active,
                    )
                )

        existing_seo = (
            await session.execute(select(SeoMetadata).where(SeoMetadata.page_slug == "home"))
        ).scalar_one_or_none()
        if not existing_seo:
            session.add(
                SeoMetadata(
                    page_slug="home",
                    meta_title="FormFit – Free Government Form Photo & Document Toolkit",
                    meta_description="Resize, compress, crop and convert photos, signatures and PDFs for SSC, RRB, UPSC, UP Police, NEET, and JEE.",
                    canonical_url="/",
                )
            )

        await session.commit()
        print("FormFit seed data ensured successfully.")


if __name__ == "__main__":
    from app.core.runtime import configure_event_loop
    configure_event_loop()
    asyncio.run(seed_database())
