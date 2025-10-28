'use client';

import { useRef } from 'react';
import Navigation from '@/components/layout/Navigation';
import Footer from '@/components/layout/Footer';
import CalendarView from '@/components/calendar/CalendarView';

export default function Home() {
  return (
    <>
      <Navigation />

      <main className="pt-20">
        {/* Hero/Header Section */}
        <section id="home" className="bg-gradient-to-br from-[#CC0000] to-[#990000] text-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-[#CC0000] font-bold text-4xl">ML</span>
                </div>
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4">
                Moose Lodge #620
              </h1>
              <p className="text-xl sm:text-2xl text-red-100 max-w-3xl mx-auto">
                Building Community, Supporting Families, Making a Difference
              </p>
              <div className="mt-8">
                <button
                  onClick={() => {
                    const element = document.getElementById('calendar');
                    if (element) {
                      const offset = 80;
                      const elementPosition = element.offsetTop - offset;
                      window.scrollTo({ top: elementPosition, behavior: 'smooth' });
                    }
                  }}
                  className="bg-white text-[#CC0000] px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors shadow-lg"
                >
                  View Events
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Calendar Section */}
        <section id="calendar" className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-[#003366] mb-4">
                Event Calendar
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Stay updated with all our upcoming events, meetings, and activities
              </p>
            </div>
            <CalendarView />
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-[#003366] mb-4">
                About Our Lodge
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-lg text-gray-700 mb-4">
                  Moose Lodge #620 has been serving our community for over 50 years. We are a fraternal
                  organization dedicated to supporting our members and making a positive impact in our community.
                </p>
                <p className="text-lg text-gray-700 mb-4">
                  Our members enjoy fellowship, participate in charitable activities, and support various
                  community programs including Mooseheart and Moosehaven.
                </p>
                <p className="text-lg text-gray-700">
                  Whether you're interested in joining or simply want to learn more about our organization,
                  we welcome you to reach out or visit us during our open hours.
                </p>
              </div>
              <div className="bg-white p-8 rounded-lg shadow-lg">
                <h3 className="text-2xl font-bold text-[#CC0000] mb-6">What We Offer</h3>
                <ul className="space-y-4">
                  <li className="flex items-start">
                    <svg className="w-6 h-6 text-[#FFD700] mr-3 mt-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Community service and charitable programs</span>
                  </li>
                  <li className="flex items-start">
                    <svg className="w-6 h-6 text-[#FFD700] mr-3 mt-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Social events and gatherings</span>
                  </li>
                  <li className="flex items-start">
                    <svg className="w-6 h-6 text-[#FFD700] mr-3 mt-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Family-friendly activities</span>
                  </li>
                  <li className="flex items-start">
                    <svg className="w-6 h-6 text-[#FFD700] mr-3 mt-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Member benefits and support</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Hours Section */}
        <section id="hours" className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-[#003366] mb-4">
                Hours of Operation
              </h2>
            </div>
            <div className="max-w-2xl mx-auto bg-gradient-to-br from-[#003366] to-[#004488] text-white rounded-lg shadow-xl p-8">
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-blue-400 pb-3">
                  <span className="font-semibold">Monday - Thursday</span>
                  <span>3:00 PM - 10:00 PM</span>
                </div>
                <div className="flex justify-between items-center border-b border-blue-400 pb-3">
                  <span className="font-semibold">Friday</span>
                  <span>3:00 PM - 12:00 AM</span>
                </div>
                <div className="flex justify-between items-center border-b border-blue-400 pb-3">
                  <span className="font-semibold">Saturday</span>
                  <span>12:00 PM - 12:00 AM</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Sunday</span>
                  <span>12:00 PM - 8:00 PM</span>
                </div>
              </div>
              <div className="mt-6 pt-6 border-t border-blue-400 text-center text-blue-100">
                <p className="text-sm">Hours may vary during holidays and special events</p>
              </div>
            </div>
          </div>
        </section>

        {/* Location Section */}
        <section id="location" className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-[#003366] mb-4">
                Visit Us
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h3 className="text-2xl font-bold text-[#CC0000] mb-6">Location</h3>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <svg className="w-6 h-6 text-[#003366] mr-3 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <div>
                      <p className="font-semibold text-gray-900">Address</p>
                      <p className="text-gray-600">123 Main Street</p>
                      <p className="text-gray-600">Anytown, ST 12345</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <svg className="w-6 h-6 text-[#003366] mr-3 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <div>
                      <p className="font-semibold text-gray-900">Phone</p>
                      <p className="text-gray-600">(555) 123-4567</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <svg className="w-6 h-6 text-[#003366] mr-3 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <div>
                      <p className="font-semibold text-gray-900">Email</p>
                      <p className="text-gray-600">info@mooselodge620.org</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-300 rounded-lg shadow-lg overflow-hidden h-[400px] flex items-center justify-center">
                <div className="text-center text-gray-600">
                  <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <p className="font-medium">Map Embed Placeholder</p>
                  <p className="text-sm mt-2">Integrate with Google Maps or similar service</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-[#003366] mb-4">
                Get In Touch
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
              </p>
            </div>
            <div className="max-w-2xl mx-auto bg-gray-50 rounded-lg shadow-lg p-8">
              <div className="text-center text-gray-600">
                <svg className="w-16 h-16 mx-auto mb-4 text-[#003366]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <p className="font-medium text-lg mb-2">Contact Form Placeholder</p>
                <p className="text-sm mb-6">Form fields will be implemented in a future update</p>
                <div className="space-y-3 text-left max-w-md mx-auto">
                  <div className="bg-white p-4 rounded border border-gray-200">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <div className="h-10 bg-gray-100 rounded"></div>
                  </div>
                  <div className="bg-white p-4 rounded border border-gray-200">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <div className="h-10 bg-gray-100 rounded"></div>
                  </div>
                  <div className="bg-white p-4 rounded border border-gray-200">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                    <div className="h-32 bg-gray-100 rounded"></div>
                  </div>
                  <div className="pt-2">
                    <div className="h-12 bg-gray-300 rounded flex items-center justify-center text-gray-500 font-medium">
                      Send Message
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
