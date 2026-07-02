import { Link } from 'react-router-dom';
import { Heart, Target, Eye } from 'lucide-react';

const About = () => (
  <div className="max-w-4xl mx-auto px-4 py-16">
    <h1 className="text-4xl font-bold mb-6">About BloodFinder</h1>
    <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
      BloodFinder is a comprehensive MERN stack platform designed to bridge the gap between blood donors
      and patients during medical emergencies. Our mission is to ensure no life is lost due to blood unavailability.
    </p>

    <div className="grid md:grid-cols-3 gap-6 mb-12">
      {[
        { icon: Heart, title: 'Our Mission', desc: 'Connect eligible donors with patients within minutes using AI-powered matching.' },
        { icon: Target, title: 'Our Goal', desc: 'Build a nationwide network of verified donors, hospitals, and blood banks.' },
        { icon: Eye, title: 'Our Vision', desc: 'Zero deaths due to blood shortage through technology and community.' },
      ].map((item) => (
        <div key={item.title} className="card text-center">
          <item.icon className="w-10 h-10 text-primary-600 mx-auto mb-3" />
          <h3 className="font-semibold mb-2">{item.title}</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
        </div>
      ))}
    </div>

    <div className="card">
      <h2 className="text-2xl font-bold mb-4">Technology Stack</h2>
      <div className="grid sm:grid-cols-2 gap-4 text-sm">
        <div>
          <h4 className="font-semibold mb-2">Frontend</h4>
          <p className="text-gray-600 dark:text-gray-400">React, Redux Toolkit, Tailwind CSS, Socket.io, Chart.js, Leaflet Maps</p>
        </div>
        <div>
          <h4 className="font-semibold mb-2">Backend</h4>
          <p className="text-gray-600 dark:text-gray-400">Node.js, Express, MongoDB, JWT, bcrypt, Nodemailer, Socket.io</p>
        </div>
      </div>
    </div>
  </div>
);

export default About;
