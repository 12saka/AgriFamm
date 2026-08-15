'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../../hooks/useAuth';
import { api } from '../../../services/api';
import { Button, Input, Card } from '@farmerp/ui';
import { 
  Sprout, User, Warehouse, MapPin, Briefcase, 
  Settings, Check, ArrowLeft, ArrowRight, Camera, 
  Map, Compass, CheckCircle2, Crown, Star, Zap, Building2, DollarSign 
} from 'lucide-react';
import styles from './wizard.module.css';

interface PlanOption {
  id: string;
  name: string;
  price: string;
  priceKES: string;
  period: string;
  desc: string;
  features: string[];
  icon: React.ReactNode;
  popular: boolean;
}

export default function WizardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  
  const [step, setStep] = useState(1);

  // Form State
  // Step 1: Personal Info
  const [farmerName, setFarmerName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarMock, setAvatarMock] = useState<string | null>(null);

  // Step 2: Farm Details
  const [farmName, setFarmName] = useState('');
  const [farmSize, setFarmSize] = useState('');
  const [farmUnit, setFarmUnit] = useState('Hectares'); // Hectares vs Acres
  const [farmType, setFarmType] = useState('Mixed Farming'); // Crops, Livestock, Mixed, Dairy, Poultry

  // Step 3: Location
  const [country, setCountry] = useState('Kenya');
  const [region, setRegion] = useState('');
  const [coordinates, setCoordinates] = useState('');

  // Step 4: Business details
  const [businessReg, setBusinessReg] = useState('');
  const [taxId, setTaxId] = useState('');
  const [coopName, setCoopName] = useState('');

  // Step 5: Preferences
  const [farmLogoMock, setFarmLogoMock] = useState<string | null>(null);
  const [primaryFocus, setPrimaryFocus] = useState('Maize and Dairy Cattle');

  // Step 6: Plan Selection
  const [selectedPlan, setSelectedPlan] = useState('starter');

  const planOptions: PlanOption[] = [
    {
      id: 'starter',
      name: 'Starter',
      price: '$9',
      priceKES: 'KSh 1,170',
      period: '/month',
      desc: 'Essential tools for smallholder and family farms.',
      features: ['1 Farm', 'Up to 10 Hectares', '2 Users', 'Basic Crop & Livestock Logs', 'Weather Alerts'],
      icon: <Zap className="w-5 h-5" />,
      popular: false,
    },
    {
      id: 'professional',
      name: 'Professional',
      price: '$29',
      priceKES: 'KSh 3,770',
      period: '/month',
      desc: 'Advanced analytics, storage tracking, and team tools.',
      features: ['3 Farms', 'Up to 100 Hectares', '5 Users', 'Silo & Warehouse Tracking', 'Finance & Budgets', 'Reports Export (PDF/CSV)', 'Email & SMS Alerts'],
      icon: <Star className="w-5 h-5" />,
      popular: true,
    },
    {
      id: 'business',
      name: 'Business',
      price: '$79',
      priceKES: 'KSh 10,270',
      period: '/month',
      desc: 'For commercial farms with crew tracking and AI insights.',
      features: ['10 Farms', 'Up to 1,000 Hectares', '20 Users', 'Full Payroll & Task Dispatch', 'GPS Field Tracking', 'AI Crop Diagnosis', 'Custom API Integrations'],
      icon: <Crown className="w-5 h-5" />,
      popular: false,
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 'Custom',
      priceKES: 'Contact Sales',
      period: '',
      desc: 'Complete solution for agribusinesses and large estates.',
      features: ['Unlimited Farms', 'Unlimited Hectares', 'Unlimited Users', 'Satellite GIS Mapping', 'Dedicated Hosting', '24/7 SLA Account Manager'],
      icon: <Building2 className="w-5 h-5" />,
      popular: false,
    },
  ];

  // Load name from auth user & plan from query
  useEffect(() => {
    if (user && user.name) {
      setFarmerName(user.name);
    }
    const planParam = searchParams.get('plan');
    if (planParam && planOptions.some(p => p.id === planParam)) {
      setSelectedPlan(planParam);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, searchParams]);

  const TOTAL_STEPS = 6;

  // Validation checkers per step
  const isStep1Valid = farmerName.trim() && phone.trim().length >= 8;
  const isStep2Valid = farmName.trim() && farmSize.trim() && !isNaN(Number(farmSize));
  const isStep3Valid = country.trim() && region.trim();
  const isStep4Valid = true; // Optional fields
  const isStep5Valid = primaryFocus.trim();
  const isStep6Valid = selectedPlan.trim();

  const handleNext = () => {
    if (step === 1 && !isStep1Valid) return;
    if (step === 2 && !isStep2Valid) return;
    if (step === 3 && !isStep3Valid) return;
    if (step === 4 && !isStep4Valid) return;
    
    if (step < TOTAL_STEPS) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const detectCoordinates = () => {
    // Generate dummy GPS coordinates
    const lat = (1.2921 + (Math.random() - 0.5) * 0.1).toFixed(4);
    const lng = (36.8219 + (Math.random() - 0.5) * 0.1).toFixed(4);
    setCoordinates(`${lat}° S, ${lng}° E (Nairobi Valley)`);
  };

  const handleFinish = async () => {
    // Save onboarding state to backend
    try {
      const createdFarm: any = await api.post('farms/onboard', {
        name: farmName || `${farmerName}'s Farmstead`,
        size: parseFloat(farmSize || '50'),
        location: `${region}, ${country}`,
        description: `${farmType} - ${primaryFocus}`,
      });
      if (createdFarm && createdFarm.id) {
        localStorage.setItem('farmerp_farm_id', createdFarm.id);
      }
    } catch (e) {
      console.warn('Backend farm onboarding API call failed, continuing with client state:', e);
    }

    // Save onboarding state to localStorage & cookies
    localStorage.setItem('agrifamm_onboarded', 'true');
    document.cookie = 'agrifamm_onboarded=true; path=/; max-age=31536000; SameSite=Lax';
    localStorage.setItem('agrifamm_farmer_name', farmerName);
    localStorage.setItem('agrifamm_farm_name', farmName);
    localStorage.setItem('agrifamm_farm_size', `${farmSize} ${farmUnit}`);
    localStorage.setItem('agrifamm_farm_type', farmType);
    localStorage.setItem('agrifamm_location', `${region}, ${country}`);
    localStorage.setItem('agrifamm_coordinates', coordinates || 'Detected automatically');
    localStorage.setItem('agrifamm_primary_focus', primaryFocus);
    localStorage.setItem('agrifamm_selected_plan', selectedPlan);

    // Redirect to Dashboard
    window.location.href = '/dashboard';
  };

  // Mock photo upload triggers
  const handleAvatarMock = () => {
    setAvatarMock('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120');
  };

  const handleLogoMock = () => {
    setFarmLogoMock('https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&q=80&w=120');
  };

  const stepIsValid = (s: number) => {
    switch (s) {
      case 1: return isStep1Valid;
      case 2: return isStep2Valid;
      case 3: return isStep3Valid;
      case 4: return isStep4Valid;
      case 5: return isStep5Valid;
      case 6: return isStep6Valid;
      default: return true;
    }
  };

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        {/* Logo header */}
        <div className={styles.logoHeader}>
          <Sprout className="w-7 h-7 text-emerald-600" />
          <span className={styles.logoText}>AgriFamm Setup Wizard</span>
        </div>

        {/* STEP STATUS TRACKER */}
        <div className={styles.progressTracker}>
          {[
            { nr: 1, label: 'Profile', icon: <User className="w-4 h-4" /> },
            { nr: 2, label: 'Farm', icon: <Warehouse className="w-4 h-4" /> },
            { nr: 3, label: 'Location', icon: <MapPin className="w-4 h-4" /> },
            { nr: 4, label: 'Business', icon: <Briefcase className="w-4 h-4" /> },
            { nr: 5, label: 'Summary', icon: <Settings className="w-4 h-4" /> },
            { nr: 6, label: 'Plan', icon: <DollarSign className="w-4 h-4" /> }
          ].map((item) => (
            <div key={item.nr} className={styles.stepIndicator}>
              <div 
                className={`${styles.stepDot} ${
                  step === item.nr ? styles.stepDotActive : step > item.nr ? styles.stepDotCompleted : ''
                }`}
              >
                {step > item.nr ? <Check className="w-4 h-4" /> : item.icon}
              </div>
              <span className={styles.stepLabel}>{item.label}</span>
              {item.nr < TOTAL_STEPS && <div className={`${styles.stepLine} ${step > item.nr ? styles.stepLineCompleted : ''}`} />}
            </div>
          ))}
        </div>

        {/* MAIN WIZARD CARD */}
        <Card className={styles.card}>
          <form onSubmit={(e) => e.preventDefault()} className={styles.form}>

            {/* STEP 1: PERSONAL INFORMATION */}
            {step === 1 && (
              <div className={styles.stepContent}>
                <h2 className={styles.stepTitle}>Tell Us About Yourself</h2>
                <p className={styles.stepDesc}>Setup your farmer profile so your team members can identify you.</p>

                {/* Profile Photo Mock Upload */}
                <div className={styles.photoUploadContainer}>
                  <div className={styles.avatarPreview}>
                    {avatarMock ? (
                      <img src={avatarMock} alt="Profile Avatar" className={styles.avatarImg} />
                    ) : (
                      <User className="w-10 h-10 text-emerald-600" />
                    )}
                  </div>
                  <button 
                    type="button" 
                    onClick={handleAvatarMock} 
                    className={styles.uploadBtn}
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    <span>Upload Profile Photo</span>
                  </button>
                  {avatarMock && (
                    <button type="button" onClick={() => setAvatarMock(null)} className={styles.removeBtn}>Remove</button>
                  )}
                </div>

                <Input
                  label="Full Name"
                  type="text"
                  placeholder="John Doe"
                  value={farmerName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFarmerName(e.target.value)}
                  error={!farmerName ? 'Name is required' : ''}
                />

                <Input
                  label="Primary Contact Phone"
                  type="tel"
                  placeholder="+254 700 000 000"
                  value={phone}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)}
                  error={phone && phone.length < 8 ? 'Enter a valid phone number' : ''}
                />
              </div>
            )}

            {/* STEP 2: FARM DETAILS */}
            {step === 2 && (
              <div className={styles.stepContent}>
                <h2 className={styles.stepTitle}>Configure Your Farm</h2>
                <p className={styles.stepDesc}>Enter your primary agricultural field details to customize modules.</p>

                <Input
                  label="Farm Name"
                  type="text"
                  placeholder="Oakwood Valley Farmstead"
                  value={farmName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFarmName(e.target.value)}
                  error={!farmName ? 'Farm name is required' : ''}
                />

                <div className={styles.sizeGrid}>
                  <Input
                    label="Farm Size"
                    type="text"
                    placeholder="120"
                    value={farmSize}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFarmSize(e.target.value)}
                    error={farmSize && isNaN(Number(farmSize)) ? 'Must be a valid number' : ''}
                  />
                  
                  <div className={styles.unitSelector}>
                    <label className={styles.unitLabel}>Unit</label>
                    <div className={styles.toggleGroup}>
                      {['Hectares', 'Acres'].map((unit) => (
                        <button
                          key={unit}
                          type="button"
                          onClick={() => setFarmUnit(unit)}
                          className={`${styles.toggleBtn} ${farmUnit === unit ? styles.toggleBtnActive : ''}`}
                        >
                          {unit}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={styles.selectGroup}>
                  <label className={styles.fieldLabel}>Primary Farm Type</label>
                  <select 
                    value={farmType} 
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFarmType(e.target.value)}
                    className={styles.selectInput}
                  >
                    <option value="Mixed Farming">Mixed Farming (Crops & Animals)</option>
                    <option value="Crop Production">Crop Production (Grain/Horticulture)</option>
                    <option value="Livestock Ranching">Livestock Ranching (Beef/Sheep)</option>
                    <option value="Dairy Farming">Dairy Farming</option>
                    <option value="Poultry Farming">Poultry Farming</option>
                    <option value="Greenhouse Horticulture">Greenhouse Horticulture</option>
                  </select>
                </div>
              </div>
            )}

            {/* STEP 3: LOCATION DETAILS */}
            {step === 3 && (
              <div className={styles.stepContent}>
                <h2 className={styles.stepTitle}>Where Is Your Farm Located?</h2>
                <p className={styles.stepDesc}>This assists AgriFamm in loading hyper-local weather alerts and micro-climate soil predictions.</p>

                <Input
                  label="Country"
                  type="text"
                  placeholder="Kenya"
                  value={country}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCountry(e.target.value)}
                />

                <Input
                  label="Region / County / State"
                  type="text"
                  placeholder="Rift Valley, Nakuru County"
                  value={region}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRegion(e.target.value)}
                  error={!region ? 'Region details are required' : ''}
                />

                {/* GPS Coordinates mock */}
                <div className={styles.gpsContainer}>
                  <label className={styles.fieldLabel}>GPS Coordinates (Optional)</label>
                  <div className={styles.gpsRow}>
                    <Input
                      type="text"
                      placeholder="Latitude, Longitude"
                      value={coordinates}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCoordinates(e.target.value)}
                      className={styles.gpsInput}
                    />
                    <button 
                      type="button" 
                      onClick={detectCoordinates} 
                      className={styles.gpsDetectBtn}
                    >
                      <Compass className="w-4 h-4 mr-2" />
                      <span>Detect GPS</span>
                    </button>
                  </div>
                  <span className={styles.gpsSubtext}>Click to simulate browser GPS triangulation locator.</span>
                </div>
              </div>
            )}

            {/* STEP 4: BUSINESS DETAILS (OPTIONAL) */}
            {step === 4 && (
              <div className={styles.stepContent}>
                <h2 className={styles.stepTitle}>Business & Co-op Details</h2>
                <p className={styles.stepDesc}>Add legal or cooperative records. You can skip this step if you are farming independently.</p>

                <Input
                  label="Business Registration Number (Optional)"
                  type="text"
                  placeholder="AG-987452-X"
                  value={businessReg}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBusinessReg(e.target.value)}
                />

                <Input
                  label="Tax ID / VAT Registration (Optional)"
                  type="text"
                  placeholder="P05128362D"
                  value={taxId}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTaxId(e.target.value)}
                />

                <Input
                  label="Cooperative / Association Affiliation (Optional)"
                  type="text"
                  placeholder="Rift Valley Grain Growers Co-op"
                  value={coopName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCoopName(e.target.value)}
                />
              </div>
            )}

            {/* STEP 5: REVIEW SUMMARY & PREFERENCES */}
            {step === 5 && (
              <div className={styles.stepContent}>
                <h2 className={styles.stepTitle}>Review and Confirm</h2>
                <p className={styles.stepDesc}>Everything looks solid! Review your farm preferences below before choosing a plan.</p>

                {/* Farm Logo upload mock */}
                <div className={styles.photoUploadContainer}>
                  <div className={styles.logoPreview}>
                    {farmLogoMock ? (
                      <img src={farmLogoMock} alt="Farm Logo" className={styles.logoImg} />
                    ) : (
                      <Sprout className="w-10 h-10 text-emerald-600" />
                    )}
                  </div>
                  <button 
                    type="button" 
                    onClick={handleLogoMock} 
                    className={styles.uploadBtn}
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    <span>Upload Farm Logo (Optional)</span>
                  </button>
                  {farmLogoMock && (
                    <button type="button" onClick={() => setFarmLogoMock(null)} className={styles.removeBtn}>Remove</button>
                  )}
                </div>

                <Input
                  label="Primary Crop Types & Livestock Breeds"
                  type="text"
                  placeholder="e.g. Maize, Beans, Holstein Dairy Cattle"
                  value={primaryFocus}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPrimaryFocus(e.target.value)}
                />

                {/* Summary Table */}
                <div className={styles.summaryTable}>
                  <div className={styles.summaryRow}>
                    <span>Farmer:</span>
                    <strong>{farmerName}</strong>
                  </div>
                  <div className={styles.summaryRow}>
                    <span>Farm Name:</span>
                    <strong>{farmName} ({farmSize} {farmUnit})</strong>
                  </div>
                  <div className={styles.summaryRow}>
                    <span>Category:</span>
                    <strong>{farmType}</strong>
                  </div>
                  <div className={styles.summaryRow}>
                    <span>Location:</span>
                    <strong>{region}, {country}</strong>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 6: CHOOSE YOUR PLAN */}
            {step === 6 && (
              <div className={styles.stepContent}>
                <h2 className={styles.stepTitle}>Choose Your Plan</h2>
                <p className={styles.stepDesc}>
                  Select the subscription tier that fits your farm. All plans start with a <strong>14-day free trial</strong> — no payment required now.
                </p>

                <div className={styles.planGrid}>
                  {planOptions.map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlan(plan.id)}
                      className={`${styles.planCard} ${selectedPlan === plan.id ? styles.planCardSelected : ''} ${plan.popular ? styles.planCardPopular : ''}`}
                    >
                      {plan.popular && <span className={styles.planBadge}>Most Popular</span>}
                      {selectedPlan === plan.id && (
                        <div className={styles.planCheckmark}>
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                      )}

                      <div className={styles.planHeader}>
                        <div className={`${styles.planIcon} ${selectedPlan === plan.id ? styles.planIconSelected : ''}`}>
                          {plan.icon}
                        </div>
                        <h3 className={styles.planName}>{plan.name}</h3>
                        <div className={styles.planPriceRow}>
                          <span className={styles.planPrice}>{plan.price}</span>
                          {plan.period && <span className={styles.planPeriod}>{plan.period}</span>}
                        </div>
                        <span className={styles.planPriceKES}>{plan.priceKES}</span>
                        <p className={styles.planDesc}>{plan.desc}</p>
                      </div>

                      <ul className={styles.planFeatures}>
                        {plan.features.map((feat) => (
                          <li key={feat} className={styles.planFeatureItem}>
                            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  ))}
                </div>

                <div className={styles.completionAlert}>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>You'll start your 14-day free trial. You can upgrade or change plans anytime from Settings.</span>
                </div>
              </div>
            )}

            {/* NAV ACTIONS */}
            <div className={styles.navActions}>
              {step > 1 ? (
                <Button 
                  type="button" 
                  variant="secondary" 
                  onClick={handleBack}
                  className={styles.backBtn}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  <span>Back</span>
                </Button>
              ) : (
                <div />
              )}

              {step < TOTAL_STEPS ? (
                <Button 
                  type="button" 
                  onClick={handleNext}
                  disabled={!stepIsValid(step)}
                  className={styles.nextBtn}
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button 
                  type="button" 
                  onClick={handleFinish}
                  disabled={!isStep6Valid}
                  className={styles.finishBtn}
                >
                  <span>Start Free Trial</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </main>
  );
}
