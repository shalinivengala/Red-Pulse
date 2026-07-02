import { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import toast from 'react-hot-toast';

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Message sent! We will get back to you soon.');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold mb-2">Contact Us</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-10">Have questions? We are here to help.</p>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          {[
            { icon: Mail, label: 'Email', value: 'support@bloodfinder.com' },
            { icon: Phone, label: 'Helpline', value: '104 / 1912' },
            { icon: MapPin, label: 'Location', value: 'Vijayawada, India' },
          ].map((item) => (
            <div key={item.label} className="flex items-start gap-4 card">
              <item.icon className="w-5 h-5 text-primary-600 mt-1" />
              <div>
                <p className="font-medium">{item.label}</p>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label className="label">Name</label>
            <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div>
            <label className="label">Message</label>
            <textarea className="input-field min-h-[120px]" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
          </div>
          <button type="submit" className="btn-primary flex items-center gap-2">
            <Send className="w-4 h-4" /> Send Message
          </button>
        </form>
      </div>
    </div>
  );
};

export default Contact;
