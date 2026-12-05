-- ============================================================================
-- Hindi Bhajan Manjari — Vertical Social Media Reels & YouTube Shorts Seed
-- Inserts all 9 vertical (9:16) clips into public.sankirtan_media ordered with
-- high-resolution thumbnails first, editable from /admin/sankirtan.
-- ============================================================================

INSERT INTO public.sankirtan_media
  (title, description, media_type, media_url, thumbnail_url, event_type, city, event_date, is_featured, is_published, sort_order)
VALUES
  (
    'इस प्रेम कथा को कहाँ तक गायें ✨🙏',
    'राघवेन्द्र ब्रजवासी जी द्वारा भावपूर्ण प्रेम कथा एवं कृष्ण भक्ति संकीर्तन।',
    'video',
    'https://youtube.com/shorts/k10hyMv2lak',
    'https://img.youtube.com/vi/k10hyMv2lak/maxresdefault.jpg',
    'bhajan-sandhya',
    'वृंदावन धाम',
    'YouTube Shorts',
    true,
    true,
    1
  ),
  (
    'राधा नाम गालो सहारा मिलेगा 🌸',
    'बरसाना एवं ब्रज भाव में राधा नाम की मधुर संकीर्तन प्रस्तुति।',
    'video',
    'https://youtube.com/shorts/4OWOCVhtMRI',
    'https://img.youtube.com/vi/4OWOCVhtMRI/maxresdefault.jpg',
    'radha-naam',
    'बरसाना / वृंदावन',
    'YouTube Shorts',
    true,
    true,
    2
  ),
  (
    'उधो मत अइयो समझाने जाके कांटा लगे सोई जाने 🥀',
    'राघवेन्द्र ब्रजवासी जी — हृदयस्पर्शी ब्रज पद एवं भजन प्रस्तुति।',
    'video',
    'https://youtube.com/shorts/SNZLpDpv2DI',
    'https://img.youtube.com/vi/SNZLpDpv2DI/maxresdefault.jpg',
    'bhajan-sandhya',
    'वृंदावन धाम',
    'YouTube Shorts',
    true,
    true,
    3
  ),
  (
    'मेरे रमण बिहारी का रूप जग से निराला है ✨🌺',
    'राधा रमण बिहारी जी के पावन दर्शन व भावपूर्ण भजन — वृंदावन।',
    'video',
    'https://youtube.com/shorts/XDqE3Hi-_0M',
    'https://img.youtube.com/vi/XDqE3Hi-_0M/maxresdefault.jpg',
    'bhajan-sandhya',
    'वृंदावन धाम',
    'YouTube Shorts',
    true,
    true,
    4
  ),
  (
    'राधा गोरी गोरी — मधुर राधा नाम संकीर्तन',
    'युगल सरकार की मधुर संकीर्तन प्रस्तुति — राघवेन्द्र ब्रजवासी जी।',
    'video',
    'https://youtube.com/shorts/eJmvgka4QF4',
    'https://img.youtube.com/vi/eJmvgka4QF4/maxresdefault.jpg',
    'radha-naam',
    'वृंदावन धाम',
    'YouTube Shorts',
    true,
    true,
    5
  ),
  (
    'राधा नाम संकीर्तन — दिव्य मंच झलक 1',
    'Instagram Reel — राघवेन्द्र ब्रजवासी जी एवं मंडली का जीवंत संकीर्तन प्रवाह।',
    'video',
    'https://www.instagram.com/reel/Dgekb89q_SY/',
    '/images/sankirtan/raghvendradi_03.jpg',
    'radha-naam',
    'वृंदावन धाम',
    'Instagram Reel',
    true,
    true,
    6
  ),
  (
    'भव्य भजन संध्या — भावपूर्ण प्रस्तुति 2',
    'Instagram Reel — ब्रज रस व पारंपरिक भजन संध्या की झलक।',
    'video',
    'https://www.instagram.com/reel/DcS1Wx8swQv/',
    '/images/sankirtan/raghvendradi_04.jpg',
    'bhajan-sandhya',
    'संपूर्ण भारत',
    'Instagram Reel',
    true,
    true,
    7
  ),
  (
    'युगल सरकार संकीर्तन उत्सव — झलक 3',
    'Instagram Reel — पारिवारिक व मंदिर महोत्सव में सामूहिक संकीर्तन।',
    'video',
    'https://www.instagram.com/reel/DaA4WLrsNHT/',
    '/images/sankirtan/raghvendradi_07.jpg',
    'radha-naam',
    'संपूर्ण भारत',
    'Instagram Reel',
    true,
    true,
    8
  ),
  (
    'राधा रानी की कृपा — संकीर्तन रील 4',
    'Instagram Reel — भक्तिमय वातावरण एवं मधुर पद-गायन।',
    'video',
    'https://www.instagram.com/reel/DZRdRseBDCx/',
    '/images/sankirtan/raghvendradi_08.jpg',
    'vivah-sankirtan',
    'वृंदावन धाम',
    'Instagram Reel',
    true,
    true,
    9
  );
