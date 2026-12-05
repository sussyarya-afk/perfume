import os

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.accounts.models import CustomerProfile
from apps.catalog.models import Collection, Product, ProductVariant, ScentNote

User = get_user_model()


COLLECTIONS = [
    {
        "slug": "oud-and-resins",
        "name": "Oud & Resins",
        "tagline": "Deep agarwood, smoked resins, and nocturnal warmth.",
        "description": "Inspired by Middle Eastern & Indian oud perfumery traditions, macerated for extended skin longevity.",
        "sort_order": 1,
    },
    {
        "slug": "floral-extrait",
        "name": "Floral & Velvet",
        "tagline": "Luminous petals grounded by roasted woods and sandalwood.",
        "description": "High-concentration floral extracts balanced with creamy woods, pear, and incense.",
        "sort_order": 2,
    },
    {
        "slug": "spiced-nocturne",
        "name": "Spiced Nocturne",
        "tagline": "Warm cardamom, amberwood, and evening spice.",
        "description": "Bold evening signatures composed around crushed spices, resinous amber, and woods.",
        "sort_order": 3,
    },
    {
        "slug": "traditional-attars",
        "name": "Artisanal Attars",
        "tagline": "Alcohol-free concentrated oils in 3ml, 6ml, and 12ml flacons.",
        "description": "Traditional roll-on and dip-stick attar oils crafted for intimate projection and all-day ritual wear.",
        "sort_order": 4,
    },
    {
        "slug": "discovery-and-gifting",
        "name": "Discovery & Gifting",
        "tagline": "10ml travel vials, wedding favours, and bespoke corporate coffrets.",
        "description": "Travel-ready 10ml atomizers and custom-curated celebration boxes for weddings and corporate gifting.",
        "sort_order": 5,
    },
]


PRODUCTS = [
    {
        "collection_slug": "oud-and-resins",
        "slug": "marj-oud-imperial",
        "name": "Marj Oud Imperial",
        "subtitle": "Smoked Agarwood, Saffron & Rose Extrait",
        "category": "perfume",
        "concentration": "Extrait de Parfum · 28%",
        "olfactory_family": "Woody Oriental Oud",
        "description": "An opulent agarwood tribute anchored by warm saffron, leather-toned labdanum, and velvety Damask rose. Balanced for Tamil Nadu's coastal evenings and formal gatherings.",
        "editorial_story": "Curated proposal flagship inspired by classic Marj & Middle Eastern oud profiles featured in Nextora Parfums' signature repertoire.",
        "longevity_hours": "14–18 Hours",
        "sillage": "Commanding",
        "batch_code": "NXT-OUD-01",
        "is_featured": True,
        "image_url": "/images/products/oud-sovereign.jpg",
        "liquid_color": "#D48C17",
        "cap_finish": "#FFB800",
        "bottle_style": "prism",
        "variants": [
            {"volume_ml": 50, "volume_label": "50ml Spray", "format_type": "Eau de Parfum", "price_inr": 1850, "stock_qty": 32, "sku": "NXT-MARJ-50"},
            {"volume_ml": 10, "volume_label": "10ml Travel Vial", "format_type": "Discovery Vial", "price_inr": 450, "stock_qty": 65, "sku": "NXT-MARJ-10"},
            {"volume_ml": 12, "volume_label": "12ml Attar", "format_type": "Pure Attar Oil", "price_inr": 950, "stock_qty": 24, "sku": "NXT-MARJ-ATT12"},
        ],
        "notes": [
            ("top", "Kashmiri Saffron", "Pampore", 88),
            ("top", "Pink Peppercorn", "Réunion", 68),
            ("heart", "Damask Rose", "Isparta", 84),
            ("heart", "Smoked Incense", "Dhofar", 79),
            ("base", "Aged Agarwood", "Assam & Cambodia", 96),
            ("base", "Ambergris Accord", "House Blend", 86),
        ],
    },
    {
        "collection_slug": "floral-extrait",
        "slug": "guidance-velvet-extrait",
        "name": "Velvet Guidance",
        "subtitle": "Spiced Pear, Roasted Hazelnut & Sandalwood",
        "category": "perfume",
        "concentration": "Extrait de Parfum · 26%",
        "olfactory_family": "Floral Creamy Woody",
        "description": "Crisp orchard pear and toasted hazelnut dissolve into a plush heart of osmanthus, saffron, and rose, resting on warm Mysore sandalwood and sacred frankincense.",
        "editorial_story": "Inspired by coveted niche floral-woody creations in Nextora Parfums' catalog, bottled in 50ml collector glass and 10ml travel vials.",
        "longevity_hours": "12–16 Hours",
        "sillage": "Enveloping",
        "batch_code": "NXT-FLR-02",
        "is_featured": True,
        "image_url": "/images/products/royal-attars.jpg",
        "liquid_color": "#E6B44C",
        "cap_finish": "#FFB800",
        "bottle_style": "prism",
        "variants": [
            {"volume_ml": 50, "volume_label": "50ml Spray", "format_type": "Extrait de Parfum", "price_inr": 1950, "stock_qty": 28, "sku": "NXT-GVE-50"},
            {"volume_ml": 10, "volume_label": "10ml Travel Vial", "format_type": "Discovery Vial", "price_inr": 480, "stock_qty": 54, "sku": "NXT-GVE-10"},
        ],
        "notes": [
            ("top", "Orchard Pear", "Mediterranean", 80),
            ("top", "Roasted Hazelnut", "Piedmont Accord", 82),
            ("heart", "Osmanthus Blossom", "Guilin", 86),
            ("heart", "Saffron & Rose", "House Accord", 78),
            ("base", "Mysore Sandalwood", "South India", 92),
            ("base", "Labdanum & Vanilla", "Andalusia", 84),
        ],
    },
    {
        "collection_slug": "spiced-nocturne",
        "slug": "most-wanted-nocturne",
        "name": "Nocturne Cardamom",
        "subtitle": "Green Cardamom, Toffee Amber & Black Woods",
        "category": "perfume",
        "concentration": "Eau de Parfum Intense · 24%",
        "olfactory_family": "Spiced Amber Gourmand",
        "description": "A magnetic evening signature opening with crushed Idukki green cardamom, melting into warm dark toffee and sculpted amberwood.",
        "editorial_story": "Crafted for twilight celebrations and nightwear, pairing Southern spice heritage with modern nocturnal amber.",
        "longevity_hours": "10–14 Hours",
        "sillage": "Bold",
        "batch_code": "NXT-SPC-03",
        "is_featured": True,
        "image_url": "/images/products/spiced-amber.jpg",
        "liquid_color": "#B85C18",
        "cap_finish": "#181C1B",
        "bottle_style": "monolith",
        "variants": [
            {"volume_ml": 50, "volume_label": "50ml Spray", "format_type": "Eau de Parfum", "price_inr": 1650, "stock_qty": 36, "sku": "NXT-NOC-50"},
            {"volume_ml": 10, "volume_label": "10ml Travel Vial", "format_type": "Discovery Vial", "price_inr": 420, "stock_qty": 70, "sku": "NXT-NOC-10"},
        ],
        "notes": [
            ("top", "Green Cardamom", "Idukki Hills", 92),
            ("top", "Ginger Zest", "Malabar", 66),
            ("heart", "Burnt Toffee Accord", "Atelier Blend", 88),
            ("heart", "Cinnamon Bark", "Ceylon", 74),
            ("base", "Amberwood", "Resinous Accord", 90),
            ("base", "Bourbon Vetiver", "Reunion", 76),
        ],
    },
    {
        "collection_slug": "oud-and-resins",
        "slug": "emerald-saffron-reserve",
        "name": "Thondi Emerald Saffron",
        "subtitle": "Sea-Breeze Vetiver, Saffron & Deep Cedar",
        "category": "perfume",
        "concentration": "Extrait de Parfum · 25%",
        "olfactory_family": "Aromatic Woody Reserve",
        "description": "Named in homage to Nextora's coastal hometown of Thondi, balancing crisp coastal mineral air and green vetiver against golden saffron and aged cedar.",
        "editorial_story": "House signature proposal celebrating Nextora Parfums' deep forest green and gold identity.",
        "longevity_hours": "11–14 Hours",
        "sillage": "Refined",
        "batch_code": "NXT-THN-04",
        "is_featured": True,
        "image_url": "/images/products/oud-sovereign.jpg",
        "liquid_color": "#1E5F52",
        "cap_finish": "#FFB800",
        "bottle_style": "prism",
        "variants": [
            {"volume_ml": 50, "volume_label": "50ml Spray", "format_type": "Extrait de Parfum", "price_inr": 1750, "stock_qty": 22, "sku": "NXT-THN-50"},
            {"volume_ml": 10, "volume_label": "10ml Travel Vial", "format_type": "Discovery Vial", "price_inr": 440, "stock_qty": 48, "sku": "NXT-THN-10"},
        ],
        "notes": [
            ("top", "Bergamot & Sea Salt", "Coastal Accord", 82),
            ("top", "Golden Saffron", "Kashmir", 85),
            ("heart", "Clary Sage", "Mediterranean", 72),
            ("heart", "Black Tea Leaf", "Nilgiris", 76),
            ("base", "Haitian Vetiver", "Distilled Root", 90),
            ("base", "Atlas Cedar & Musk", "Highlands", 84),
        ],
    },
    {
        "collection_slug": "traditional-attars",
        "slug": "attar-royal-amber",
        "name": "Royal Amber Attar",
        "subtitle": "Pure Aged Amber, Labdanum & Sandalwood Oil",
        "category": "attar",
        "concentration": "100% Alcohol-Free Attar",
        "olfactory_family": "Resinous Traditional Attar",
        "description": "A dense, golden alcohol-free attar oil offering warm honeyed labdanum, benzoin tears, and creamy sandalwood in classic 3ml, 6ml, and 12ml crystal flacons.",
        "editorial_story": "Available in Nextora Parfums' core traditional attar denominations (3ml, 6ml, 12ml).",
        "longevity_hours": "16–24 Hours",
        "sillage": "Intimate to Rich",
        "batch_code": "NXT-ATT-05",
        "is_featured": False,
        "image_url": "/images/products/royal-attars.jpg",
        "liquid_color": "#E09612",
        "cap_finish": "#FFB800",
        "bottle_style": "attar",
        "variants": [
            {"volume_ml": 3, "volume_label": "3ml Attar", "format_type": "Pure Attar Oil", "price_inr": 320, "stock_qty": 60, "sku": "NXT-AMB-3"},
            {"volume_ml": 6, "volume_label": "6ml Attar", "format_type": "Pure Attar Oil", "price_inr": 580, "stock_qty": 44, "sku": "NXT-AMB-6"},
            {"volume_ml": 12, "volume_label": "12ml Attar", "format_type": "Pure Attar Oil", "price_inr": 1050, "stock_qty": 26, "sku": "NXT-AMB-12"},
        ],
        "notes": [
            ("top", "Nutmeg & Honeyed Resin", "Spice Accord", 70),
            ("heart", "Cistus Labdanum", "Amber Resin", 88),
            ("heart", "Sumatran Benzoin", "Balsamic", 82),
            ("base", "Aged Mysore Sandalwood", "South India", 95),
            ("base", "Madagascar Vanilla Pod", "Tincture", 80),
        ],
    },
    {
        "collection_slug": "traditional-attars",
        "slug": "attar-madurai-jasmine",
        "name": "Madurai Night Jasmine Attar",
        "subtitle": "Sambac Jasmine, White Musk & Soft Cedar",
        "category": "attar",
        "concentration": "100% Alcohol-Free Attar",
        "olfactory_family": "Pure White Floral Oil",
        "description": "Inspired by dusk-harvested Tamil Nadu malli blossoms macerated gently into white sandalwood and clean skin musk.",
        "editorial_story": "Honoring regional botanical craft in 3ml, 6ml, and 12ml pure attar flacons.",
        "longevity_hours": "12–16 Hours",
        "sillage": "Moderate",
        "batch_code": "NXT-JAS-06",
        "is_featured": False,
        "image_url": "/images/products/royal-attars.jpg",
        "liquid_color": "#F0CA5E",
        "cap_finish": "#FFB800",
        "bottle_style": "attar",
        "variants": [
            {"volume_ml": 3, "volume_label": "3ml Attar", "format_type": "Pure Attar Oil", "price_inr": 290, "stock_qty": 55, "sku": "NXT-JAS-3"},
            {"volume_ml": 6, "volume_label": "6ml Attar", "format_type": "Pure Attar Oil", "price_inr": 540, "stock_qty": 38, "sku": "NXT-JAS-6"},
            {"volume_ml": 12, "volume_label": "12ml Attar", "format_type": "Pure Attar Oil", "price_inr": 980, "stock_qty": 20, "sku": "NXT-JAS-12"},
        ],
        "notes": [
            ("top", "Crushed Green Stem", "Botanical", 64),
            ("heart", "Madurai Sambac Jasmine", "Tamil Nadu", 96),
            ("heart", "Tuberose Absolute", "Night Bloom", 78),
            ("base", "White Sandalwood", "Santalum", 86),
            ("base", "Clean Skin Musk", "Atelier Accord", 82),
        ],
    },
    {
        "collection_slug": "discovery-and-gifting",
        "slug": "atelier-discovery-trio",
        "name": "Atelier Discovery Trio (3 × 10ml)",
        "subtitle": "Marj Oud, Velvet Guidance & Nocturne Cardamom",
        "category": "discovery",
        "concentration": "3 × 10ml Extrait & EDP Vials",
        "olfactory_family": "Curated Discovery Set",
        "description": "Experience Nextora Parfums' three signature houses in pocket-sized 10ml glass atomizers—ideal for travel, layering, or discovering your daily signature before committing to 50ml.",
        "editorial_story": "Showcasing Nextora Parfums' popular 10ml travel vial format in a bespoke presentation tray.",
        "longevity_hours": "10–18 Hours",
        "sillage": "Versatile",
        "batch_code": "NXT-DIS-07",
        "is_featured": True,
        "image_url": "/images/products/discovery-vials.jpg",
        "liquid_color": "#D99B1C",
        "cap_finish": "#FFB800",
        "bottle_style": "discovery",
        "variants": [
            {"volume_ml": 30, "volume_label": "3 × 10ml Coffret", "format_type": "Discovery Trio", "price_inr": 1190, "stock_qty": 45, "sku": "NXT-TRIO-30"},
            {"volume_ml": 10, "volume_label": "10ml Single Vial", "format_type": "Discovery Vial", "price_inr": 420, "stock_qty": 80, "sku": "NXT-TRIO-10"},
        ],
        "notes": [
            ("top", "Saffron, Pear & Cardamom", "Trio Opening", 85),
            ("heart", "Damask Rose & Toffee", "Trio Heart", 84),
            ("base", "Agarwood & Sandalwood", "Trio Drydown", 92),
        ],
    },
    {
        "collection_slug": "discovery-and-gifting",
        "slug": "bespoke-celebration-coffret",
        "name": "Bespoke Celebration Coffret",
        "subtitle": "50ml Signature Spray + 6ml Royal Attar Pairing",
        "category": "gifting",
        "concentration": "Gift Duo · Custom Monogram Ready",
        "olfactory_family": "Luxury Gifting Edition",
        "description": "Designed for weddings, return gifts, and milestone corporate gifting—pairing a 50ml Eau de Parfum spray with a 6ml concentrated attar in forest green & gold keepsake packaging.",
        "editorial_story": "Reflecting Nextora Parfums' dedicated wedding return gift and corporate bulk gifting services.",
        "longevity_hours": "14–20 Hours",
        "sillage": "Ceremonial",
        "batch_code": "NXT-GFT-08",
        "is_featured": False,
        "image_url": "/images/products/discovery-vials.jpg",
        "liquid_color": "#C98A18",
        "cap_finish": "#FFB800",
        "bottle_style": "prism",
        "variants": [
            {"volume_ml": 56, "volume_label": "50ml + 6ml Duo", "format_type": "Gift Coffret", "price_inr": 2390, "stock_qty": 18, "sku": "NXT-GFT-DUO"},
            {"volume_ml": 100, "volume_label": "Bulk Sample Box (5 × 10ml)", "format_type": "Event Favours", "price_inr": 1950, "stock_qty": 15, "sku": "NXT-GFT-EVT5"},
        ],
        "notes": [
            ("top", "Saffron & Bergamot", "Ceremonial", 82),
            ("heart", "Rose & Osmanthus", "Heart", 86),
            ("base", "Oud, Amber & Sandalwood", "Base", 94),
        ],
    },
]


class Command(BaseCommand):
    help = "Seed Nextora Parfums collections, fragrances, variants, scent notes, and demo accounts."

    def add_arguments(self, parser):
        parser.add_argument("--catalog-only", action="store_true")
        parser.add_argument("--if-empty", action="store_true")

    @transaction.atomic
    def handle(self, *args, **options):
        if options["if_empty"] and Product.objects.exists():
            self.stdout.write("Catalog already populated. Skipping seed.")
            return

        collection_map = {}
        for col_data in COLLECTIONS:
            col, _ = Collection.objects.update_or_create(
                slug=col_data["slug"],
                defaults=col_data,
            )
            collection_map[col.slug] = col

        for prod_data in PRODUCTS:
            p = dict(prod_data)
            col_slug = p.pop("collection_slug")
            variants = p.pop("variants")
            notes = p.pop("notes")
            p["collection"] = collection_map[col_slug]

            product, _ = Product.objects.update_or_create(
                slug=p["slug"],
                defaults=p,
            )

            for v_data in variants:
                ProductVariant.objects.update_or_create(
                    sku=v_data["sku"],
                    defaults={**v_data, "product": product},
                )

            product.notes.all().delete()
            for layer, name, origin, intensity in notes:
                ScentNote.objects.create(
                    product=product,
                    layer=layer,
                    name=name,
                    origin=origin,
                    intensity=intensity,
                )

        admin_password = os.getenv("DEMO_ADMIN_PASSWORD")
        customer_password = os.getenv("DEMO_CUSTOMER_PASSWORD")
        if settings.DEBUG and not options["catalog_only"] and admin_password and customer_password:
            self.seed_demo_accounts(admin_password, customer_password)

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {Collection.objects.count()} collections, {Product.objects.count()} fragrances, and {ProductVariant.objects.count()} variants."
            )
        )

    def seed_demo_accounts(self, admin_password, customer_password):
        admin_user, created = User.objects.get_or_create(
            username="atelier@nextoraparfums.local",
            defaults={
                "email": "atelier@nextoraparfums.local",
                "first_name": "Atelier",
                "last_name": "Director",
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if created:
            admin_user.set_password(admin_password)
            admin_user.save()
        CustomerProfile.objects.get_or_create(
            user=admin_user,
            defaults={"city": "Thondi", "state": "Tamil Nadu"},
        )

        customer_user, created = User.objects.get_or_create(
            username="guest@nextoraparfums.local",
            defaults={
                "email": "guest@nextoraparfums.local",
                "first_name": "Aarav",
                "last_name": "Natarajan",
            },
        )
        if created:
            customer_user.set_password(customer_password)
            customer_user.save()
        CustomerProfile.objects.get_or_create(
            user=customer_user,
            defaults={"city": "Ramanathapuram", "state": "Tamil Nadu", "pincode": "623501"},
        )


