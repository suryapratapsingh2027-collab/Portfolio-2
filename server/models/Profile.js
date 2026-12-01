import mongoose from 'mongoose';

const socialSchema = new mongoose.Schema(
  {
    platform: { type: String, required: true, trim: true, maxlength: 40 }, // github, linkedin, twitter, instagram, ...
    url: { type: String, required: true, trim: true, maxlength: 500 },
    visible: { type: Boolean, default: true },
  },
  { _id: true }
);

// Singleton document holding the portfolio owner's identity.
const profileSchema = new mongoose.Schema(
  {
    fullName: { type: String, trim: true, default: '', maxlength: 120 },
    shortName: { type: String, trim: true, default: '', maxlength: 40 }, // used for navbar logo
    title: { type: String, trim: true, default: '', maxlength: 120 },
    greeting: { type: String, trim: true, default: 'Hey', maxlength: 60 },
    animatedTitles: { type: [String], default: [] },
    heroIntro: { type: String, trim: true, default: '', maxlength: 600 },
    aboutTagline: { type: String, trim: true, default: '< I build stuff 🚀 />', maxlength: 80 },
    about: { type: String, trim: true, default: '', maxlength: 4000 },
    background: { type: String, trim: true, default: '', maxlength: 3000 },
    careerObjective: { type: String, trim: true, default: '', maxlength: 2000 },
    logo: { type: String, default: '' }, // navbar / brand mark
    heroImage: { type: String, default: '' },
    aboutImage: { type: String, default: '' },
    contactImage: { type: String, default: '' },
    resumeUrl: { type: String, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '', maxlength: 160 },
    phone: { type: String, trim: true, default: '', maxlength: 40 },
    location: { type: String, trim: true, default: '', maxlength: 160 },
    availability: { type: String, trim: true, default: '', maxlength: 120 },
    socials: { type: [socialSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Profile', profileSchema);