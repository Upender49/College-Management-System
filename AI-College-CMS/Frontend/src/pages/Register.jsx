import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadFile } from '../services/upload.services';
import { registerCollege } from '../services/register.services';

export function Register() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  // -- Form State --
  const [formData, setFormData] = useState({
    collegeName: '',
    category: '',
    codeType: '',
    code: '',
    affiliatedTo: 'Independent',
    naacGrade: 'Not Accredited',
    nirfRanking: '',
    domain: '',
    establishedYear: '',
    website1: '',
    website2: '',
    website3: '',
    latitude: '',
    longitude: '',
    phones: [''],
    landlines: [''],
  });

  const [files, setFiles] = useState({
    logo: null,
    background_image: null
  });

  const [campuses, setCampuses] = useState([
    { addressLine: '', city: '', state: '', pincode: '', isMainCampus: true }
  ]);

  const [contacts, setContacts] = useState([
    { prefix: '', firstName: '', lastName: '', gender: '', email: '', phones: [''], landlines: [''] }
  ]);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');

  const resetForm = () => {
    setFormData({
      collegeName: '', category: '', codeType: '', code: '',
      affiliatedTo: 'Independent', naacGrade: 'Not Accredited', nirfRanking: '',
      domain: '', establishedYear: '', website1: '', website2: '', website3: '',
      latitude: '', longitude: '', phones: [''], landlines: ['']
    });
    setFiles({ logo: null, background_image: null });
    setCampuses([{ addressLine: '', city: '', state: '', pincode: '', isMainCampus: true }]);
    setContacts([{ prefix: '', firstName: '', lastName: '', gender: '', email: '', phones: [''], landlines: [''] }]);
    setCurrentStep(1);
  };

  // -- Handlers --
  const handleNext = () => {
    // Basic validation for Step 1
    if (currentStep === 1) {
      if (!formData.collegeName || !formData.category || !formData.code || !formData.codeType) {
        setError('Please fill in all required fields (marked with *)');
        return;
      }
    }
    setError('');
    setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrev = () => {
    setError('');
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addCampus = () => {
    setCampuses([...campuses, { addressLine: '', city: '', state: '', pincode: '', isMainCampus: false }]);
  };

  const removeCampus = (index) => {
    if (campuses.length > 1) {
      setCampuses(campuses.filter((_, i) => i !== index));
    }
  };

  const addContact = () => {
    setContacts([...contacts, { prefix: '', firstName: '', lastName: '', gender: '', email: '', phones: [''], landlines: [''] }]);
  };

  const removeContact = (index) => {
    if (contacts.length > 1) {
      setContacts(contacts.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (currentStep !== 3) return;

    // Contact mapping
    const contactPersons = contacts.map(c => ({
      prefix: c.prefix,
      firstName: c.firstName,
      lastName: c.lastName,
      gender: c.gender,
      email: c.email,
      phones: c.phones.filter(Boolean),
      landlines: c.landlines.filter(Boolean),
    }));

    // Campus mapping
    const mappedCampuses = campuses.map(c => ({
      campusName: c.isMainCampus ? 'Main Campus' : 'Branch Campus',
      addressLine: c.addressLine,
      city: c.city,
      state: c.state,
      pincode: c.pincode,
      latitude: formData.latitude ? parseFloat(formData.latitude) : undefined,
      longitude: formData.longitude ? parseFloat(formData.longitude) : undefined,
    }));

    const websites = [formData.website1, formData.website2, formData.website3].filter(Boolean);

    const payload = {
      collegeName: formData.collegeName,
      category: formData.category,
      codeType: formData.codeType,
      code: formData.code,
      affiliatedTo: formData.affiliatedTo,
      naacGrade: formData.naacGrade,
      nirfRanking: formData.nirfRanking ? Number(formData.nirfRanking) : undefined,
      domain: formData.domain,
      establishedYear: formData.establishedYear ? Number(formData.establishedYear) : undefined,
      websites,
      phones: formData.phones.filter(Boolean),
      landlines: formData.landlines.filter(Boolean),
      campuses: mappedCampuses,
      contactPersons,
      logo: null,
      background_image: null,
    };

    setLoading(true);
    setError('');
    
    try {
      // 1. Handle File Uploads via Services if present
      if (files.logo) {
        const fdLogo = new FormData();
        fdLogo.append('file', files.logo);
        const logoRes = await uploadFile(fdLogo);
        if (logoRes.status && logoRes.data?.upload?._id) {
          payload.logo = logoRes.data.upload._id;
        }
      }

      if (files.background_image) {
        const fdBg = new FormData();
        fdBg.append('file', files.background_image);
        const bgRes = await uploadFile(fdBg);
        if (bgRes.status && bgRes.data?.upload?._id) {
          payload.background_image = bgRes.data.upload._id;
        }
      }

      // 2. Register College via Form Service Payload
      const res = await registerCollege(payload);
      
      if (!res.status) {
        throw new Error(res.error || 'Something went wrong. Please try again.');
      }

      setSuccess(true);
      setSuccessMessage('Request sent successfully');
      resetForm();
    } catch (err) {
      setError('Something went wrong. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // -- UI Helpers --
  const renderStepIndicator = () => (
    <div className="flex items-center justify-center gap-0 mb-10 px-4">
      {[1, 2, 3].map((num) => (
        <React.Fragment key={num}>
          <div className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => setCurrentStep(num)}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
              currentStep === num 
                ? 'bg-gradient-to-br from-blue-600 to-blue-500 text-white shadow-lg' 
                : currentStep > num 
                  ? 'bg-emerald-500 text-white' 
                  : 'bg-slate-200 text-slate-400'
            }`}>
              {currentStep > num ? '✓' : num}
            </div>
            <span className={`text-[11px] font-semibold hidden sm:block ${
              currentStep === num ? 'text-blue-600' : currentStep > num ? 'text-emerald-600' : 'text-slate-400'
            }`}>
              {num === 1 ? 'Basic Info' : num === 2 ? 'Address' : 'Contact'}
            </span>
          </div>
          {num < 3 && (
            <div className={`h-[3px] flex-1 rounded transition-colors duration-300 ${
              currentStep > num ? 'bg-gradient-to-r from-blue-600 to-blue-500' : 'bg-slate-200'
            }`}></div>
          )}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen relative py-10 md:py-16 text-slate-600 font-sans px-4 sm:px-6 lg:px-8">
      {/* Background decorations */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-blue-100/30 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-blue-200/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="font-bold text-3xl md:text-4xl text-slate-900 mb-2">Register Your College</h1>
          <p className="text-slate-500 mx-auto max-w-xl">Complete the form below to register your institution on the platform.</p>
        </div>

        {renderStepIndicator()}

        {error && (
          <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white/80 backdrop-blur-xl rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          
          {/* STEP 1 */}
          <div className={currentStep === 1 ? 'block p-6 sm:p-10 transition-all' : 'hidden'}>
            <h2 className="font-bold text-xl text-slate-900 border-b pb-3 mb-6">Basic Information</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">College Name *</label>
                <input type="text" value={formData.collegeName} onChange={(e) => setFormData({...formData, collegeName: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200" required={currentStep === 1} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category *</label>
                  <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200" required={currentStep === 1}>
                    <option value="">Select</option>
                    <option value="Central University">Central University</option>
                    <option value="State University">State University</option>
                    <option value="Private University">Private University</option>
                    <option value="Autonomous College">Autonomous College</option>
                    <option value="Affiliated College">Affiliated College</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Code Type *</label>
                  <select value={formData.codeType} onChange={(e) => setFormData({...formData, codeType: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200" required={currentStep === 1}>
                    <option value="">Select</option>
                    <option value="AISHE">AISHE</option>
                    <option value="UDISE">UDISE</option>
                    <option value="Counseling">Counseling Code</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Code *</label>
                  <input type="text" value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200" required={currentStep === 1} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Affiliated To</label>
                  <input type="text" value={formData.affiliatedTo} onChange={(e) => setFormData({...formData, affiliatedTo: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">NAAC Grade</label>
                  <select value={formData.naacGrade} onChange={(e) => setFormData({...formData, naacGrade: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200">
                    <option value="Not Accredited">Not Accredited</option>
                    <option value="A++">A++</option>
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B++">B++</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">NIRF Ranking</label>
                  <input type="number" value={formData.nirfRanking} onChange={(e) => setFormData({...formData, nirfRanking: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200" />
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Domain (e.g. jntuh.ac.in)</label>
                  <input type="text" value={formData.domain} onChange={(e) => setFormData({...formData, domain: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Established Year</label>
                  <input type="number" value={formData.establishedYear} onChange={(e) => setFormData({...formData, establishedYear: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Primary Website</label>
                <input type="text" value={formData.website1} onChange={(e) => setFormData({...formData, website1: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">College Logo (Optional)</label>
                  <input type="file" accept="image/*" onChange={(e) => setFiles({...files, logo: e.target.files[0]})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Background Image (Optional)</label>
                  <input type="file" accept="image/*" onChange={(e) => setFiles({...files, background_image: e.target.files[0]})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white" />
                </div>
              </div>
            </div>
          </div>

          {/* STEP 2 */}
          <div className={currentStep === 2 ? 'block p-6 sm:p-10 transition-all' : 'hidden'}>
            <h2 className="font-bold text-xl text-slate-900 border-b pb-3 mb-6">Campuses & Address</h2>
            
            {campuses.map((campus, idx) => (
              <div key={idx} className="bg-slate-50 p-5 rounded-2xl border border-slate-100 mb-5 relative">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-slate-700 text-sm">Campus {idx + 1}</h3>
                  {idx > 0 && (
                    <button type="button" onClick={() => removeCampus(idx)} className="text-red-500 text-sm">Remove</button>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Address Line</label>
                    <input type="text" value={campus.addressLine} onChange={(e) => {
                      const newCampuses = [...campuses];
                      newCampuses[idx].addressLine = e.target.value;
                      setCampuses(newCampuses);
                    }} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">City</label>
                      <input type="text" value={campus.city} onChange={(e) => {
                        const newCampuses = [...campuses];
                        newCampuses[idx].city = e.target.value;
                        setCampuses(newCampuses);
                      }} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">State</label>
                      <input type="text" value={campus.state} onChange={(e) => {
                        const newCampuses = [...campuses];
                        newCampuses[idx].state = e.target.value;
                        setCampuses(newCampuses);
                      }} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Pincode</label>
                      <input type="text" value={campus.pincode} onChange={(e) => {
                        const newCampuses = [...campuses];
                        newCampuses[idx].pincode = e.target.value;
                        setCampuses(newCampuses);
                      }} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <button type="button" onClick={addCampus} className="text-blue-600 font-semibold text-sm mb-6">+ Add Another Campus</button>

            <h3 className="font-bold text-slate-900 border-b pb-2 mb-4 mt-4">Geo-Location</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Latitude</label>
                <input type="number" step="any" value={formData.latitude} onChange={(e) => setFormData({...formData, latitude: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Longitude</label>
                <input type="number" step="any" value={formData.longitude} onChange={(e) => setFormData({...formData, longitude: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200" />
              </div>
            </div>
          </div>

          {/* STEP 3 */}
          <div className={currentStep === 3 ? 'block p-6 sm:p-10 transition-all' : 'hidden'}>
            <h2 className="font-bold text-xl text-slate-900 border-b pb-3 mb-6">Contact Persons</h2>
            
            {contacts.map((contact, idx) => (
              <div key={idx} className="bg-slate-50 p-5 rounded-2xl border border-slate-100 mb-5 relative">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-slate-700 text-sm">Contact Person {idx + 1}</h3>
                  {idx > 0 && (
                    <button type="button" onClick={() => removeContact(idx)} className="text-red-500 text-sm">Remove</button>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Prefix</label>
                      <select value={contact.prefix} onChange={(e) => {
                        const newContacts = [...contacts]; newContacts[idx].prefix = e.target.value; setContacts(newContacts);
                      }} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white" required={currentStep === 3}>
                        <option value="">Select</option><option value="Mr">Mr</option><option value="Mrs">Mrs</option><option value="Ms">Ms</option><option value="Dr">Dr</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">First Name *</label>
                      <input type="text" value={contact.firstName} onChange={(e) => {
                        const newContacts = [...contacts]; newContacts[idx].firstName = e.target.value; setContacts(newContacts);
                      }} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white" required={currentStep === 3} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Last Name *</label>
                      <input type="text" value={contact.lastName} onChange={(e) => {
                        const newContacts = [...contacts]; newContacts[idx].lastName = e.target.value; setContacts(newContacts);
                      }} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white" required={currentStep === 3} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Gender</label>
                      <select value={contact.gender} onChange={(e) => {
                        const newContacts = [...contacts]; newContacts[idx].gender = e.target.value; setContacts(newContacts);
                      }} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white">
                        <option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email *</label>
                    <input type="email" value={contact.email} onChange={(e) => {
                      const newContacts = [...contacts]; newContacts[idx].email = e.target.value; setContacts(newContacts);
                    }} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white" required={currentStep === 3} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone *</label>
                      <input type="text" value={contact.phones[0]} onChange={(e) => {
                        const newContacts = [...contacts]; newContacts[idx].phones[0] = e.target.value; setContacts(newContacts);
                      }} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white" required={currentStep === 3} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Landline</label>
                      <input type="text" value={contact.landlines[0]} onChange={(e) => {
                        const newContacts = [...contacts]; newContacts[idx].landlines[0] = e.target.value; setContacts(newContacts);
                      }} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <button type="button" onClick={addContact} className="text-blue-600 font-semibold text-sm mb-6">+ Add Another Person</button>

            {/* General College Contacts */}
            <h3 className="font-bold text-slate-900 border-b pb-2 mb-4 mt-2">General College Phones</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">College Phone</label>
                <input type="text" value={formData.phones[0]} onChange={(e) => setFormData({...formData, phones: [e.target.value]})} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">College Landline</label>
                <input type="text" value={formData.landlines[0]} onChange={(e) => setFormData({...formData, landlines: [e.target.value]})} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50" />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="px-6 sm:px-10 py-6 bg-slate-50 border-t flex justify-between">
            {currentStep > 1 ? (
              <button type="button" onClick={handlePrev} className="px-6 py-2.5 bg-white border border-slate-200 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
                Previous
              </button>
            ) : <div />}

            {currentStep < totalSteps ? (
              <button type="button" onClick={handleNext} className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-semibold shadow hover:bg-blue-700 transition-colors">
                Next Step
              </button>
            ) : (
              <button type="submit" disabled={loading} className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-bold shadow hover:bg-emerald-700 transition-colors disabled:opacity-50">
                {loading ? 'Submitting...' : 'Submit Registration'}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Success Modal */}
      {success && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="bg-white rounded-3xl p-10 max-w-md w-full text-center shadow-2xl scale-100">
            <div className="w-20 h-20 mx-auto mb-6 bg-emerald-50 rounded-full flex items-center justify-center">
              <span className="text-3xl">✅</span>
            </div>
            <h3 className="font-bold text-2xl text-slate-900 mb-2">{successMessage}</h3>
            <p className="text-slate-500 mb-6">Your college registration has been submitted successfully to the portal administrators.</p>
            <p className="text-sm text-slate-400 mb-8">Status: <span className="font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-full ml-1">Pending</span></p>
            <button onClick={() => { setSuccess(false); navigate('/'); }} className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors">
              Return to Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
