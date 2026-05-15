const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String },
  startDate: { type: String },
  endDate: { type: String },
  current: { type: Boolean, default: false },
  description: { type: String },
  employmentType: { type: String },
  industry: { type: String },
  logo: { type: String, default: null }
});

const educationSchema = new mongoose.Schema({
  school: { type: String, required: true },
  degree: { type: String },
  fieldOfStudy: { type: String },
  startDate: { type: String },
  endDate: { type: String },
  grade: { type: String },
  activities: { type: String },
  current: { type: Boolean, default: false },
  description: { type: String },
  logo: { type: String, default: null }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  firstName: { type: String },
  lastName: { type: String },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  avatar: { type: String },
  phone: { type: String },
  countryCode: { type: String },
  dialCode: { type: String },
  timezone: { type: String },
  prefix: { type: String },
  work: {
    organization: { value: { type: String }, show: { type: Boolean, default: false } },
    title: { value: { type: String }, show: { type: Boolean, default: false } },
    role: { value: { type: String }, show: { type: Boolean, default: false } },
    email: { value: { type: String }, show: { type: Boolean, default: false } },
    logo: { value: { type: String }, show: { type: Boolean, default: false } },
  },
  privacy: { type: String, default: 'Public' },
  about: { type: String },
  
  address: {
    country: { type: String },
    state: { type: String },
    city: { type: String },
    street: { type: String },
    pincode: { type: String },
    showOnVcard: { type: Boolean, default: false }
  },
  
  socials: {
    facebook: { link: { type: String }, show: { type: Boolean, default: false } },
    twitter: { link: { type: String }, show: { type: Boolean, default: false } },
    linkedin: { link: { type: String }, show: { type: Boolean, default: false } },
    youtube: { link: { type: String }, show: { type: Boolean, default: false } },
  },

  experience: [experienceSchema],
  education: [educationSchema],
  meetings: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Meeting' }],
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
