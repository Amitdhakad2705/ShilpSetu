import React from 'react';
import { ShieldCheck, Heart, Sparkles, BookOpen, Award, Users, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const About = () => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';

  return (
    <div className="about-page-view">
      <div className="about-hero-strip">
        <div className="container">
          <span className="about-eyebrow">{isHindi ? 'शिल्पसेतु की कहानी' : 'The Story of ShilpSetu'}</span>
          <h1 className="about-title">
            {isHindi ? 'परंपरा के हाथों को दुनिया के दिलों से जोड़ना' : 'Connecting Hands of Tradition to Hearts of the World'}
          </h1>
          <p className="about-tagline-sub">
            {isHindi
              ? 'डिजिटल समावेशन, पूछताछ-आधारित नैतिक वाणिज्य और सांस्कृतिक संरक्षण के माध्यम से भारतीय विरासत शिल्पकारों का सशक्तिकरण।'
              : 'Empowering Indian heritage artisans through digital inclusion, enquiry-based ethical commerce, and cultural preservation.'}
          </p>
        </div>
      </div>

      <div className="container about-body">
        {/* Academic Project Accreditation Card */}
        
        {/* <div className="academic-highlight-box card">
          <div className="academic-header">
            <BookOpen size={24} color="var(--color-primary)" />
            <h2 className="academic-box-title">
              {isHindi ? 'शैक्षणिक परियोजना साख' : 'Academic Project Credentials'}
            </h2>
          </div>
          <div className="academic-meta-grid">
            <div className="meta-block">
              <span className="meta-label">{isHindi ? 'डिग्री कार्यक्रम' : 'Degree Program'}</span>
              <span className="meta-val">Bachelor of Technology (B.Tech)</span>
            </div>
            <div className="meta-block">
              <span className="meta-label">{isHindi ? 'विशेषज्ञता' : 'Specialization'}</span>
              <span className="meta-val">Computer Science & Engineering (CSE)</span>
            </div>
            <div className="meta-block">
              <span className="meta-label">{isHindi ? 'संस्थान' : 'Institution'}</span>
              <span className="meta-val">Truba Institute of Engineering and Information Technology, Bhopal</span>
            </div>
            <div className="meta-block">
              <span className="meta-label">{isHindi ? 'संबद्ध विश्वविद्यालय' : 'Affiliating University'}</span>
              <span className="meta-val">Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV)</span>
            </div>
            <div className="meta-block">
              <span className="meta-label">{isHindi ? 'शैक्षणिक सत्र' : 'Academic Session'}</span>
              <span className="meta-val">2026–2027</span>
            </div>
            <div className="meta-block">
              <span className="meta-label">{isHindi ? 'परियोजना प्रकार' : 'Project Type'}</span>
              <span className="meta-val">Full-Stack MERN Production Web Application</span>
            </div>
          </div>
        </div> */}

        {/* Mission & Purpose */}
        <section className="about-section">
          <h2 className="about-section-heading">
            {isHindi ? 'समस्या जिसका हम समाधान करते हैं' : 'The Problem We Solve'}
          </h2>
          <p className="about-text">
            {isHindi
              ? 'पारंपरिक भारतीय हस्तशिल्प हजारों वर्षों से चली आ रही जीवंत विरासत का प्रतिनिधित्व करते हैं—जयपुर की ब्लू पॉटरी से लेकर मिथिला की मधुबनी कला तक। हालांकि, मुख्य कारीगरों को कई चुनौतियों का सामना करना पड़ता है:'
              : 'Traditional Indian handicrafts represent an unbroken chain of living heritage spanning thousands of years—from the quartz pastes of Jaipur Blue Pottery to the intricate vegetable-dye brushstrokes of Mithila Madhubani art. However, master craftsmen frequently suffer from severe structural challenges:'}
          </p>
          <ul className="problem-points-list">
            <li>
              <strong>{isHindi ? 'बिचौलियों द्वारा शोषण:' : 'Multi-tiered Middlemen Exploitation:'}</strong>{' '}
              {isHindi
                ? 'दलाल और शहरी बुटीक प्रामाणिक शिल्पों पर 400% से 600% तक लाभ कमाते हैं, जबकि कारीगर परिवार को 20% से भी कम मिलता है।'
                : 'Brokers and urban retail boutiques often mark up authentic handicrafts by 400% to 600%, while transferring less than 20% of the sale value to the artisan household.'}
            </li>
            <li>
              <strong>{isHindi ? 'सीधे ग्राहक संवाद का अभाव:' : 'Lack of Direct Customer Communication:'}</strong>{' '}
              {isHindi
                ? 'मास ई-कॉमर्स प्लेटफॉर्म हस्तनिर्मित कलाकृतियों को कठोर लिस्टिंग में बांधते हैं, जिससे ग्राहक कस्टम आकार या विशिष्ट प्राकृतिक रंगों का अनुरोध नहीं कर पाते।'
                : 'Mass e-commerce platforms force handmade artifacts into rigid SKU listings, preventing customers from requesting bespoke dimensions, custom wedding nameplates, or specialized natural pigment combinations.'}
            </li>
            <li>
              <strong>{isHindi ? 'डिजिटल विभाजन:' : 'Digital Divide & Onboarding Friction:'}</strong>{' '}
              {isHindi
                ? 'पारंपरिक कारीगरों को जटिल कॉर्पोरेट डैशबोर्ड के बजाय व्हाट्सएप एकीकरण के साथ सरल, सहज इंटरफ़ेस की आवश्यकता होती है।'
                : 'Traditional artisans require accessible, touch-friendly interfaces with WhatsApp integration rather than convoluted corporate dashboards.'}
            </li>
          </ul>
        </section>

        {/* The ShilpSetu Solution */}
        <section className="about-section">
          <h2 className="about-section-heading">
            {isHindi ? 'शिल्पसेतु समाधान' : 'The ShilpSetu Solution'}
          </h2>
          <p className="about-text">
            <strong>ShilpSetu</strong>{' '}
            {isHindi
              ? 'एक पूछताछ-आधारित डिजिटल सेतु है जो कला प्रेमियों और कारीगरों के बीच सीधा संवाद स्थापित करता है।'
              : 'bridges this divide as an enquiry-based digital marketplace. Rather than treating heritage crafts as disposable retail items with automated cart checkouts, ShilpSetu facilitates meaningful cultural dialogue between art connoisseurs and registered craftsmen.'}
          </p>

          <div className="solution-pillars-grid">
            <div className="sol-pillar-card card">
              <CheckCircle2 size={24} color="var(--color-green)" />
              <h4>{isHindi ? 'एडमिन गुणवत्ता सत्यापन' : 'Admin Quality Moderation'}</h4>
              <p>
                {isHindi
                  ? 'प्रत्येक शिल्प का सत्यापन किया जाता है ताकि वास्तविक हस्तनिर्मित मूल और सटीक सामग्री की पुष्टि हो सके।'
                  : 'Every craft submission undergoes verification to ensure genuine handmade origin and accurate material disclosures.'}
              </p>
            </div>
            <div className="sol-pillar-card card">
              <CheckCircle2 size={24} color="var(--color-primary)" />
              <h4>{isHindi ? 'सीधा संवाद व व्हाट्सएप' : 'Direct Dialogue & WhatsApp'}</h4>
              <p>
                {isHindi
                  ? 'ग्राहक औपचारिक पूछताछ भेज सकते हैं या तुरंत कारीगरों से सीधे व्हाट्सएप पर जुड़ सकते हैं।'
                  : 'Customers can submit formal structured enquiries or immediately connect via WhatsApp with master craftsmen.'}
              </p>
            </div>
            <div className="sol-pillar-card card">
              <CheckCircle2 size={24} color="var(--color-gold-dark)" />
              <h4>{isHindi ? 'अनुकूलित कस्टम ऑर्डर' : 'Bespoke Custom Orders'}</h4>
              <p>
                {isHindi
                  ? 'वास्तुशिल्प काष्ठ नक्काशी, मंदिर पीतल घंटियों और व्यक्तिगत हथकरघा साड़ियों का कस्टम ऑर्डर दें।'
                  : 'Commission unique architectural woodwork, sacred temple brass bells, and personalized handloom sarees with custom requirements.'}
              </p>
            </div>
          </div>
        </section>

        {/* Ethical Transparency Statement */}
        <section className="about-section honesty-pledge-section card">
          <div className="pledge-icon-wrap">
            <ShieldCheck size={32} color="var(--color-primary)" />
          </div>
          <div>
            <h3 className="pledge-title">
              {isHindi ? 'हमारी पारदर्शिता व शैक्षणिक ईमानदारी की प्रतिज्ञा' : 'Our Transparency & Academic Integrity Pledge'}
            </h3>
            <p className="pledge-text">
              {isHindi
                ? 'शैक्षणिक अनुसंधान और नैतिक इंजीनियरिंग मानकों के अनुसार, शिल्पसेतु एक पूछताछ-संचालित प्लेटफ़ॉर्म के रूप में तैनात है। सीधा कारीगर सशक्तिकरण और सांस्कृतिक संरक्षण हमारा मार्गदर्शक सिद्धांत है।'
                : 'In accordance with academic research and ethical engineering standards, ShilpSetu is deployed as an enquiry-driven platform. We deliberately do not simulate automated payments, third-party logistics courier tracking, or fictitious warehouse fulfillment unless those systems are fully integrated and tested in live environments. Direct artisan empowerment and cultural preservation remain our guiding mandate.'}
            </p>
          </div>
        </section>
      </div>

      <style>{`
        .about-page-view {
          background-color: var(--color-bg-main);
          min-height: 80vh;
          padding-bottom: var(--space-16);
        }
        .about-hero-strip {
          background-color: var(--color-bg-secondary);
          padding: var(--space-10) 0 var(--space-8);
          border-bottom: 1px solid var(--color-border);
          text-align: center;
          transition: background-color var(--transition-normal);
        }
        .about-eyebrow {
          font-size: 0.75rem;
          text-transform: uppercase;
          color: var(--color-primary);
          font-weight: 700;
          letter-spacing: 0.1em;
          display: block;
          margin-bottom: 6px;
        }
        .about-title {
          font-family: var(--font-heading);
          font-size: clamp(2rem, 3.5vw + 1rem, 3.25rem);
          color: var(--color-text-main);
          max-width: 800px;
          margin: 0 auto var(--space-2);
          line-height: 1.15;
        }
        .about-tagline-sub {
          font-size: clamp(0.95rem, 1vw + 0.5rem, 1.15rem);
          color: var(--color-text-muted);
          max-width: 650px;
          margin: 0 auto;
          line-height: 1.6;
        }
        .about-body {
          max-width: 900px;
          margin-top: var(--space-8);
          display: flex;
          flex-direction: column;
          gap: var(--space-8);
        }
        .academic-highlight-box {
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-gold-border);
          border-left: 5px solid var(--color-primary);
          padding: var(--space-6);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-sm);
          transition: background-color var(--transition-normal);
        }
        .academic-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: var(--space-4);
          padding-bottom: var(--space-2);
          border-bottom: 1px solid var(--color-border);
        }
        .academic-box-title {
          font-family: var(--font-heading);
          font-size: 1.4rem;
          color: var(--color-text-main);
        }
        .academic-meta-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-3);
        }
        @media (min-width: 640px) {
          .academic-meta-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        .meta-block {
          display: flex;
          flex-direction: column;
        }
        .meta-label {
          font-size: 0.72rem;
          text-transform: uppercase;
          color: var(--color-text-muted);
          font-weight: 700;
        }
        .meta-val {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--color-text-main);
        }
        .about-section {
          background-color: var(--color-bg-card);
          padding: var(--space-8);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          transition: background-color var(--transition-normal);
        }
        .about-section-heading {
          font-family: var(--font-heading);
          font-size: 1.75rem;
          color: var(--color-text-main);
          margin-bottom: var(--space-4);
        }
        .about-text {
          font-size: 0.95rem;
          line-height: 1.7;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-4);
        }
        .problem-points-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .problem-points-list li {
          font-size: 0.9rem;
          line-height: 1.6;
          color: var(--color-text-secondary);
          padding-left: 20px;
          position: relative;
        }
        .problem-points-list li::before {
          content: '•';
          position: absolute;
          left: 0;
          color: var(--color-primary);
          font-size: 1.4rem;
          line-height: 1;
        }
        .solution-pillars-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-4);
          margin-top: var(--space-6);
        }
        @media (min-width: 640px) {
          .solution-pillars-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        .sol-pillar-card {
          padding: var(--space-5);
          background-color: var(--color-bg-main);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .sol-pillar-card h4 {
          font-family: var(--font-heading);
          font-size: 1.15rem;
        }
        .sol-pillar-card p {
          font-size: 0.85rem;
          color: var(--color-text-muted);
          line-height: 1.5;
        }
        .honesty-pledge-section {
          background: #FCF9F5;
          border: 1px solid var(--color-gold-border);
          display: flex;
          align-items: flex-start;
          gap: var(--space-5);
        }
        .pledge-icon-wrap {
          flex-shrink: 0;
          background: var(--color-primary-50);
          padding: 12px;
          border-radius: 50%;
        }
        .pledge-title {
          font-family: var(--font-heading);
          font-size: 1.35rem;
          color: var(--color-text-main);
          margin-bottom: 6px;
        }
        .pledge-text {
          font-size: 0.875rem;
          line-height: 1.65;
          color: var(--color-text-secondary);
        }
      `}</style>
    </div>
  );
};

export default About;
