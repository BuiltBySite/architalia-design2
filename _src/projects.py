# -*- coding: utf-8 -*-
"""
ARCHITALIA — Proje verileri

Her proje bir sözlüktür. Görselleri  site/assets/img/projects/<slug>/  klasörüne
01.jpg, 02.jpg ... şeklinde koyun (ilk görsel kapak olur). Ardından build.py'yi çalıştırın;
her proje için EN / TR / AR detay sayfaları otomatik oluşur.

status:  "done"      → Tamamlandı (uygulanmış proje)
         "progress"  → Devam ediyor
         "concept"   → Konsept (uygulanmamış çalışma; asla tamamlanmış gibi gösterilmez)

category: luxury-villas | private-residences | hotels-hospitality |
          restaurants-cafes | offices-commercial | beauty-wellness

Örnek:
{
  "slug": "riyadh-private-villa",
  "category": "luxury-villas",
  "status": "concept",
  "area": "1.250 m²",
  "year": "2026",
  "images": ["01.jpg", "02.jpg", "03.jpg"],
  "en": {"name": "Private Villa", "location": "Riyadh, Saudi Arabia",
         "scope": "Interior architecture, concept design, 3D visualization",
         "concept": "A calm, light-filled villa ...",
         "materials": ["Travertine", "Smoked oak", "Bronze details"]},
  "tr": {...aynı alanlar...},
  "ar": {...aynı alanlar...},
}
"""

PROJECTS = []
