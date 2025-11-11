"use client"
import { useEffect, useState,useRef,useMemo } from 'react';
import { AcceptHosted } from 'react-acceptjs';
import { AllDoctorsSlots, medicalInfo,PaymentSuccessEmail ,GetcouponDetail,createValidation, addStateDate} from "../service/config.service";
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import getSlots from '@/src/app/service/slots'
import { startOfMonth,getMonth, endOfMonth,subDays,isAfter, addMonths, eachDayOfInterval, differenceInDays,startOfDay, format,addDays, getDay,isBefore, set} from 'date-fns';
import { toast } from 'react-toastify'; // Import toast function
import { useSearchParams, useRouter } from 'next/navigation';
import { getStates, SignUp } from '../service/config.service';
import Cookies from 'js-cookie';
import { environment } from '@/src/app/environment/environment';
import LoadingOverlay from '../components/overlay/loadingOverlay';
import Link from 'next/link';
import { useAppDispatch,useAppSelector } from '@/src/hooks/hooks';
import { fetchMedCardDetails } from '@/src/store/medcardSlice';
import { useSelector } from 'react-redux';
  import IntakeModal from "@/src/app/components/admin/IntakeModel";
  import { fetchRoles } from "@/src/store/roleSlice";
import { toZonedTime } from "date-fns-tz";
import { date } from 'zod';
import { sliceEventStore } from '@fullcalendar/core/internal';

// import Modal from '../componets/modal';
const options: Intl.DateTimeFormatOptions = {
   year: 'numeric',
  month: '2-digit',
  day: '2-digit',
};





export default function BookingPageClient() {
   const inputRef = useRef<any>(null);
     const [appointmentId, setAppointmentId] = useState<string | null>(null);
     const [filteredSlots, setFilteredSlots] = useState<any[]>([]);
     const [checkSlots,setCheckSlots]=useState(false);
    const [slotsBooked, setSlotsBooked]=useState(false);
   const [isAdmin,setIsAdmin]=useState<any>(null);
     const [showModal, setShowModal] = useState(false);
   const [isIntakeModalOpen, setIsIntakeModalOpen] = useState(false);
const { medCardDetail }: any = useAppSelector((state: any) => state.medCardDetail);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [loading, setLoading] = useState(false); // Add loading state
  // const { cardName, cardDescription, cardTimeSlot,cardPrize } = cardDetails();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedCard, setSelectedCard] = useState<any>(null);
  const [selectedState, setSelectedState] = useState<any>(null);
  const [selectedTIme, setSelectedTime] = useState(null);
  const [indexd,setIndex]=useState(null);
  const [selectedDate, setSelectedDate] = useState<any>(null);
  const [selectedMonth, setSelectedMonth] = useState<any>(new Date());
  const [daysInMonth, setDaysInMonth] = useState<Date []>([]);
  const today = new Date();
  const [clicked, setClicked] = useState(false);
  const [clicked2, setClicked2] = useState(false);
  const [visibleDays, setVisibleDays] = useState<Date []>([]);
   const [startDate, setStartDate] = useState<Date>(startOfDay(new Date()));
  const [location,setLocation]=useState<any>(null);
  const [IsToken,setIsToken]=useState<any>(false)
  const [user,setUser]=useState<any>(null)
  const [availableSlot,setAvailableSlot]=useState<any>(null);
  const [isFormVaild,setIsFormVaild]=useState(true);
  const [isOpenPayment,setIsOpenPayment]=useState<any>('none')
  const [oldPrize,setOldPrize]=useState<any>(null);
  const [newCardPrize,setNewCardPrize]=useState<any>(null);
  const [discountPercentage,setDiscountPrize]=useState<any>(null);
  const [userEmail,setUserEmail]=useState<any>(null);
  const [couponId ,setCouponId]=useState<any>(null);
  const [userHasSelectedDate, setUserHasSelectedDate] = useState(false);
  const [doctorSlot,setDoctorSlot]=useState<any>(null);
  const [couponData,setCouponData]=useState<any>(null);
  const [discounts,setDiscounts]=useState<any>(null);
     const { roles}: any = useAppSelector((state) => state.roles);

const cardDetails = (medCardDetail: any) => {
  const cards = medCardDetail?.data?.flatMap((doc: any) => doc.cards) || [];

  return {
    cardName: cards.map((card: any) => card.cardName),
    cardDescription: cards.map((card: any) => card.cardDescription),
    cardTimeSlot: cards.map((card: any) => card.cardTimeSlot),
    cardPrize: cards.map((card: any) => parseFloat(card.cardPrice).toFixed(2)),
  };
};
const { cardName, cardDescription, cardTimeSlot, cardPrize } = useMemo(() => {
  return cardDetails(medCardDetail);
}, [medCardDetail]);

const dispatch=useAppDispatch();
console.log(cardPrize);
useEffect(()=>{
  dispatch(fetchMedCardDetails());
      dispatch(fetchRoles());
},[dispatch])


let finalPrize = [...(medCardDetail?.cardPrize || [])];

if (couponData?.type === "renewal" && newCardPrize?.[1]) {
  finalPrize[1] = newCardPrize[1];
} else if (couponData?.type === "new" && newCardPrize?.[0]) {
  finalPrize[0] = newCardPrize[0];
} else if (newCardPrize?.length === 2) {
  finalPrize = [...newCardPrize]; 
}
console.log(finalPrize); 
console.log("cardPrize", cardPrize);
  const router=useRouter();
   const searchParams = useSearchParams();
   const couponCode = searchParams.get('couponCode'); 
 const startOfCurrentMonth = startOfMonth(new Date());
  const endOfNextMonth = endOfMonth(addMonths(new Date(),1));

  const getDaysToShow = () => {
  const screenWidth = window.innerWidth;
  if (screenWidth < 768) return 4;    // Tailwind: < md
  if (screenWidth < 1024) return 5;   // Tailwind: < lg
  return 7;                           // Tailwind: ≥ lg
};
const [hasMovedForward, setHasMovedForward] = useState(false);
  const buttonStyle = {
    width: '40px',
    height: '40px',
   
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    outline: 'none',
    transition: 'transform 0.2s ease, background-color 0.3s ease',
    transform: clicked ? 'scale(0.9)' : 'scale(1)', 
    backgroundColor: clicked ? '#f0f0f0' : 'white', 
  };
  const buttonStyle2 = {
    width: '40px',
    height: '40px',
   
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    outline: 'none',
    transition: 'transform 0.1s ease, background-color 0.2s ease',
    transform: clicked2 ? 'scale(0.9)' : 'scale(1)', 
    backgroundColor: clicked2 ? '#f0f0f0' : 'white', 
  };
  const startOfNextMonth = addMonths(startOfCurrentMonth, 1);
  const handleChange1 = (date:any) => {
    setSelectedDate(date);
    setFormData(prevData => ({ ...prevData, date: date }));
    fetchSlots(date);
    setSelectedTime(null);
     setIndex(null);
     setUserHasSelectedDate(true); 
      fetchSlots(date);
  };
 const apiUrl=`${environment.apiURL}`;
const create_paymet_profile=async(id:any)=>{
  let a =await fetch(`${apiUrl}payment/create-payment-profile`,{
    method:"POST",
    body:JSON.stringify({transID:id}),
    headers:{
      "Content-type":'application/json'
    }
  });
  let b= await a.json();
  console.log(b);
}
const ROLES = useMemo(() => {
  if (!roles?.data) return {};
  const roleMap: any = {};
  for (const role of roles.data) {
    roleMap[role.role.toUpperCase()] = role._id;
  }
  return roleMap;
}, [roles]);

const roleId = Cookies.get("role_id") || "";
useEffect(() => {
  const staffRoleId = ROLES["STAFF"];
  const isStaff = roleId === staffRoleId;
  if (isStaff) {
    Cookies.set("STAFF", "true", { expires: 1 });
    setIsAdmin(true);
  }
}, [roleId, ROLES]);
useEffect(()=>{
  const Token = Cookies.get("token");
  const userData:any = localStorage.getItem('data')
  console.log(userData)
  if(userData && !isAdmin){
    setUser(JSON.parse(userData))

  }
  const isAdminCookie = Cookies.get("Admin");
  if(isAdminCookie){
    setIsAdmin(isAdminCookie);
  }
  if(Token){
    setIsToken(true);
  }
  const fetchStates=async()=>{
    const response= await getStates()
    console.log(response.data[0].states);
    const data =(response.data[0].states)
  setLocation(data);

  }
fetchStates();
},[])
  useEffect(() => {
  if (!selectedMonth) return;
  const selectedMonthIndex = getMonth(selectedMonth);
  const endDate = addDays(startDate, 6);
  let sevenDays = eachDayOfInterval({ start: startDate, end: endDate });
  sevenDays = sevenDays.filter((day) => getMonth(day) === selectedMonthIndex);
  setVisibleDays(sevenDays);
}, [startDate, selectedMonth]);
const handleNextWeek = () => {
  const nextWeekStart = addDays(startDate, 7);
  if (getMonth(nextWeekStart) === getMonth(selectedMonth)) {
    setStartDate(nextWeekStart);
  }
};
const handlePrevWeek = () => {
  const prevWeekStart = subDays(startDate, 7);
  const today = startOfDay(new Date());
  if (prevWeekStart >= today && getMonth(prevWeekStart) === getMonth(selectedMonth)) {
    setStartDate(prevWeekStart);
  }
};  
useEffect(() => {
  if (user && !isAdmin) {
    setFormData((prev) => ({
      ...prev,
      first_name: user.first_name ?? '',
      last_name: user.last_name ?? '',
      phone: user.phone ?? '',
      dateOfBirth: user.DOB,
      is18OrOlder: user.ageVarified == 'yes' ? 'yes' : 'no', 
      guardianDetails: {
        name: user.guardianDetails?.name ?? '',
        address: user.guardianDetails?.address ?? '',
        phone: user.guardianDetails?.phone ?? '',
         SSN:user.SSN ?? '',
      },
    }));
  }
}, [user]);
 console.log("user",user?.phone);
const fetchPaymentSuccess=async(data:any)=>{
  const response= await PaymentSuccessEmail(data)

}

  const fetchSlots = async (dates: any) => {
  const date = new Date(dates);

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  const formattedDate = `${day}-${month}-${year}`;

  const response = await AllDoctorsSlots({ date: formattedDate, state: selectedState });
  console.log("fetched slots", response.data);

  setAvailableSlot(response.data);
};
useEffect(() => {
  if (!selectedMonth) return;
  const today = startOfDay(new Date());
  const startOfSelectedMonth = startOfMonth(selectedMonth);
  const endOfSelectedMonth = endOfMonth(selectedMonth);
  const startDateForView =
    today >= startOfSelectedMonth && today <= endOfSelectedMonth
      ? today
      : startOfSelectedMonth;
  setStartDate(startDateForView);
  setSelectedDate(startDateForView);
  const sevenDays = eachDayOfInterval({
    start: startDateForView,
    end: addDays(startDateForView, 6),
  });
  setVisibleDays(sevenDays);
  fetchSlots(startDateForView);
}, [selectedMonth]);
useEffect(() => {
  if (selectedDate) {
    fetchSlots(selectedDate);
  }
}, [selectedDate, selectedState]);
useEffect(() => {
  if (!availableSlot) return;
  const filterSlotsByTime = () => {
    const now = new Date();
    const isSameDay =
      selectedDate?.getDate() === now.getDate() &&
      selectedDate?.getMonth() === now.getMonth() &&
      selectedDate?.getFullYear() === now.getFullYear();

    if (!isSameDay) {
      setFilteredSlots(availableSlot);
      return;
    }
    const filtered = availableSlot.filter((slot:any) => {
      const slotStart = slot.time; 
      const [time, meridian] = slotStart.split(" ");
      let [hours, minutes] = time.split(":").map(Number);

      if (meridian === "PM" && hours !== 12) hours += 12;
      if (meridian === "AM" && hours === 12) hours = 0;
      const slotDateTime = new Date(selectedDate);
      slotDateTime.setHours(hours, minutes, 0, 0);

      return slotDateTime > now && !slot.booked;
    });

    setFilteredSlots(filtered);
  };

  filterSlotsByTime();

  const interval = setInterval(() => {
    filterSlotsByTime();
  }, 60000);

  return () => clearInterval(interval);
}, [availableSlot, selectedDate]);
//  const isWeekend = (date: Date) => {
//   const dayOfWeek = date.getDay(); 
//   const todayDate = new Date();
//   const allSlots = [
//     "08:00 AM - 08:15 AM",
//     "08:15 AM - 08:30 AM",
//     "08:30 AM - 08:45 AM",
//     "08:45 AM - 09:00 AM",
//     "09:00 AM - 09:15 AM",
//     "09:15 AM - 09:30 AM",
//     "09:30 AM - 09:45 AM",
//     "09:45 AM - 10:00 AM",
//     "10:00 AM - 10:15 AM",
//     "10:15 AM - 10:30 AM",
//     "10:30 AM - 10:45 AM",
//     "10:45 AM - 11:00 AM",
//     "11:00 AM - 11:15 AM",
//     "11:15 AM - 11:30 AM",
//     "11:30 AM - 11:45 AM",
//     "11:45 AM - 12:00 PM",
//     "12:00 PM - 12:15 PM",
//     "12:15 PM - 12:30 PM",
//     "12:30 PM - 12:45 PM",
//     "12:45 PM - 01:00 PM",
//     "01:00 PM - 01:15 PM",
//     "01:15 PM - 01:30 PM",
//     "01:30 PM - 01:45 PM",
//     "01:45 PM - 02:00 PM",
//     "02:00 PM - 02:15 PM",
//     "02:15 PM - 02:30 PM",
//     "02:30 PM - 02:45 PM",
//     "02:45 PM - 03:00 PM",
//     "03:00 PM - 03:15 PM",
//     "03:15 PM - 03:30 PM",
//     "03:30 PM - 03:45 PM",
//     "03:45 PM - 04:00 PM",
//     "04:00 PM - 04:15 PM",
//     "04:15 PM - 04:30 PM",
//     "04:30 PM - 04:45 PM",
//     "04:45 PM - 05:00 PM",
//     "05:00 PM - 05:15 PM",
//     "05:15 PM - 05:30 PM",
//     "05:30 PM - 05:45 PM",
//     "05:45 PM - 06:00 PM",
//     "06:00 PM - 06:15 PM",
//     "06:15 PM - 06:30 PM",
//     "06:30 PM - 06:45 PM",
//     "06:45 PM - 07:00 PM",
//     "07:00 PM - 07:15 PM",
//     "07:15 PM - 07:30 PM",
//     "07:30 PM - 07:45 PM",
//     "07:45 PM - 08:00 PM"
//   ];
//   const isSameDay =
//     date.getDate() === todayDate.getDate() &&
//     date.getMonth() === todayDate.getMonth() &&
//     date.getFullYear() === todayDate.getFullYear();

//   if (!isSameDay) {
//     return allSlots;
//   }
//   const now = todayDate;
//   const filteredSlots = allSlots.filter((slot) => {
//     const slotStart = slot.split("-")[0].trim(); 
//     const [time, meridian] = slotStart.split(" ");
//     let [hours, minutes] = time.split(":").map(Number);
//     if (meridian === "PM" && hours !== 12) hours += 12;
//     if (meridian === "AM" && hours === 12) hours = 0;
//     const slotDateTime = new Date(date);
//     slotDateTime.setHours(hours, minutes, 0, 0);
//     return isAfter(slotDateTime, now);
//   });

//   return filteredSlots;
// };
const isWeekend = (date: Date) => {
  const timeZone = "America/New_York"; // or "America/Los_Angeles"
  const zonedNow = toZonedTime(new Date(), timeZone);
  const zonedDate = toZonedTime(date, timeZone);

  const allSlots = [
    "08:00 AM - 08:15 AM",
    "08:15 AM - 08:30 AM",
    "08:30 AM - 08:45 AM",
    "08:45 AM - 09:00 AM",
    "09:00 AM - 09:15 AM",
    "09:15 AM - 09:30 AM",
    "09:30 AM - 09:45 AM",
    "09:45 AM - 10:00 AM",
    "10:00 AM - 10:15 AM",
    "10:15 AM - 10:30 AM",
    "10:30 AM - 10:45 AM",
    "10:45 AM - 11:00 AM",
    "11:00 AM - 11:15 AM",
    "11:15 AM - 11:30 AM",
    "11:30 AM - 11:45 AM",
    "11:45 AM - 12:00 PM",
    "12:00 PM - 12:15 PM",
    "12:15 PM - 12:30 PM",
    "12:30 PM - 12:45 PM",
    "12:45 PM - 01:00 PM",
    "01:00 PM - 01:15 PM",
    "01:15 PM - 01:30 PM",
    "01:30 PM - 01:45 PM",
    "01:45 PM - 02:00 PM",
    "02:00 PM - 02:15 PM",
    "02:15 PM - 02:30 PM",
    "02:30 PM - 02:45 PM",
    "02:45 PM - 03:00 PM",
    "03:00 PM - 03:15 PM",
    "03:15 PM - 03:30 PM",
    "03:30 PM - 03:45 PM",
    "03:45 PM - 04:00 PM",
    "04:00 PM - 04:15 PM",
    "04:15 PM - 04:30 PM",
    "04:30 PM - 04:45 PM",
    "04:45 PM - 05:00 PM",
    "05:00 PM - 05:15 PM",
    "05:15 PM - 05:30 PM",
    "05:30 PM - 05:45 PM",
    "05:45 PM - 06:00 PM",
    "06:00 PM - 06:15 PM",
    "06:15 PM - 06:30 PM",
    "06:30 PM - 06:45 PM",
    "06:45 PM - 07:00 PM",
    "07:00 PM - 07:15 PM",
    "07:15 PM - 07:30 PM",
    "07:30 PM - 07:45 PM",
    "07:45 PM - 08:00 PM",
  ];

  const isSameDay =
    zonedDate.getDate() === zonedNow.getDate() &&
    zonedDate.getMonth() === zonedNow.getMonth() &&
    zonedDate.getFullYear() === zonedNow.getFullYear();

  if (!isSameDay) return allSlots;

  const filteredSlots = allSlots.filter((slot) => {
    const slotStart = slot.split("-")[0].trim();
    const [time, meridian] = slotStart.split(" ");
    let [hours, minutes] = time.split(":").map(Number);
    if (meridian === "PM" && hours !== 12) hours += 12;
    if (meridian === "AM" && hours === 12) hours = 0;

    const slotDateTime = new Date(zonedDate);
    slotDateTime.setHours(hours, minutes, 0, 0);

    const zonedSlotDateTime = toZonedTime(slotDateTime, timeZone);
    return isAfter(zonedSlotDateTime, zonedNow);
  });

  return filteredSlots;
};
 console.log(selectedDate)

  const [formData, setFormData] = useState({
    card: null,
    state: null,
    time: null,
    date:null,
    
    first_name: "",
    last_name:"",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    countryCode: "+1",
   dateOfBirth: "", 
   termsAccepted: false,
    is18OrOlder: "no", 
    SSN:"",
  guardianDetails: {
    name: "",
    address: "",
    phone: "",
  },
  });
  
console.log(
  "Formatted DOB:",
  formData.dateOfBirth
    ? new Date(formData.dateOfBirth).toLocaleDateString("en-GB")
    : "Not set"
);
  const handleCardSelect = (index:any) => {
    setSelectedCard(index);
    if(discounts!=null){
 setDiscountPrize(discounts[index]);
    }
    setSelectedState(null);
    setFormData(prevData => ({ ...prevData, card: index }));
    setTimeout(()=>{
        if (currentStep >= 1) {
            setCurrentStep(currentStep + 1);
          }
    },1000)
  };
  const handleSelectChange = (e:any) => {
    setSelectedState(e.target.value);
    setSelectedDate(null);
  };
  const handleNext = () => {
    if (!selectedState) {
      alert("Please select a state before proceeding.");
      return;
    }
    setCurrentStep(currentStep + 1);
  };
  const handleStateSelect = (index:any) => {
    console.log(index)
    setSelectedState(index);
    setSelectedDate(new Date());
      setFormData(prevData => ({ ...prevData, state: index }));
    setTimeout(() => {
      if (currentStep >= 2) {
        setCurrentStep(currentStep + 1);
      }
    }, 1000);
  };
const handleTimeSelect = async (time: any) => {
  if (!selectedDate) {
    toast.error("Please select a date first!"); 
    return; 
  }

  const timeRange = time; 
  const startTime = timeRange.split(' - ')[0]; 

  // Update local state and form data
  setSelectedTime(startTime);
  setFormData(prevData => ({ ...prevData, time: startTime }));

  // Call API with the new time directly instead of relying on state
  try {
    const response = await addStateDate({
      state: selectedState,
      date: selectedDate,
      time: startTime // use the freshly selected time
    });

    console.log("slots check message", response.message);
    if(response.success){
   setCheckSlots(true);
  }
  else{
    setTimeout(()=>{
   toast.error("Slot already booked");
    if (currentStep >= 3) {
    setCurrentStep(currentStep - 1);
    }
  },9000);
  
  }
    // Optionally, handle if slot is already booked
    if (!response.success) {
      toast.error(response.message);
      setSelectedTime(null);
      setFormData((prev:any )=> ({ ...prev, time: "" }));
      return;
    }

  } catch (err) {
    console.error("Error checking slot:", err);
    toast.error("Error checking slot availability.");
  }

  // Move to next step after 1 second
  setTimeout(() => {  
    if (currentStep >= 3) {
      setCurrentStep(currentStep + 1);
    }
  }, 1000);
};

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleChange = (e: any) => {
  const { name, value, type, checked } = e.target;
  if (name.startsWith("guardianDetails.")) {
    const key = name.split(".")[1];
    setFormData(prevState => ({
      ...prevState,
      guardianDetails: {
        ...prevState.guardianDetails,
        [key]: value,
      },
    }));
    validateField(name, value);
    return;
  }
  if (type === "checkbox") {
    setFormData(prevState => ({
      ...prevState,
      [name]: checked,
    }));
    if (checked) {
      setErrors(prevState => ({
        ...prevState,
        [name]: "",
      }));
    } else {
      setErrors(prevState => ({
        ...prevState,
        [name]: "You must agree to the Terms & Conditions",
      }));
    }
    return;
  }
  setFormData(prevState => ({
    ...prevState,
    [name]: value,
  }));
  validateField(name, value);
};
const validateField = (name: string, value: string) => {
  let newErrors = { ...errors };
  switch (name) {
   case "first_name":
  if (!value.trim()) {
    newErrors.first_name = "First Name is required";
  } else if (!/^[A-Za-z]+$/.test(value.trim())) {
    newErrors.first_name = "First Name must contain only letters";
  } else {
    newErrors.first_name = "";
  }
  break;

case "last_name":
  if (!value.trim()) {
    newErrors.last_name = "Last Name is required";
  } else if (!/^[A-Za-z]+$/.test(value.trim())) {
    newErrors.last_name = "Last Name must contain only letters";
  } else {
    newErrors.last_name = "";
  }
  break;

   case "phone":
  if (!value.trim()) {
    newErrors.phone = "Phone number is required";
  } else if (!/^\d+$/.test(value)) {
    newErrors.phone = "Phone number must only contain digits";
  } else if (value.length !== 10) {
    newErrors.phone = "Phone number must be exactly 10 digits";
  } else {
    newErrors.phone = "";
  }
  break;
    case "email":
      if (!value.trim()) {
        newErrors.email = "Email is required";
      }
      else if (!/^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(value)) {
        newErrors.email = "Please enter a valid email address";
      } else {
        newErrors.email = "";
      }
      break;
   case "password":
  if (!value) {
    newErrors.password = "Password is required";
  }
   else if (!/^(?=.*[A-Z])(?=.*[0-9])(?=.*[\W_]).{8,}$/.test(value)) {
    newErrors.password = "Password must be at least 8 characters long and contain at least one uppercase letter, one number, and one special character";
  } 
  else {
    newErrors.password = "";
    if (formData.confirmPassword && value !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    } else {
      newErrors.confirmPassword = "";
    }
  }
  break;
case "SSN":
   if (!/^\d{3}-\d{2}-\d{4}$/.test(value)) {
    newErrors.SSN = "SSN must be in the format XXX-XX-XXXX";
  } else {
    newErrors.SSN = "";
  }
  case "guardianDetails.phone":
     if (!value.trim()) {
    newErrors.guardianPhone = "Phone number is required";
  } else if (!/^\d+$/.test(value)) {
    newErrors.guardianPhone = "Phone number must only contain digits";
  } else if (value.length !== 10) {
    newErrors.guardianPhone = "Phone number must be exactly 10 digits";
  } else {
    newErrors.guardianPhone = "";
  }
  break;
  case "guardianDetails.address":
    if(!value.trim()){
      newErrors.guardianAddress="Address is required";
    }
    else {
  newErrors.guardianAddress = "";
}
    break;
      case "guardianDetails.name":
 if (!value.trim()) {
  newErrors.guardianName = "Name is required";
} else if (!/^[A-Za-z\s]+$/.test(value.trim())) {
  newErrors.guardianName = "Name must contain only letters";
} else {
  newErrors.guardianName = "";
}
  break;
    case "confirmPassword":
      if (formData.password && value !== formData.password) {
        newErrors.confirmPassword = "Passwords do not match";
      } else {
        newErrors.confirmPassword = "";
      }
      break;
    case "termsAccepted":
      newErrors.terms = value ? "" : "You must agree to the Terms & Conditions";
      break;
    case "is18OrOlder":
      newErrors.is18OrOlder = value ? "" : "Please select age status";
      break;
      case "dateOfBirth":
        newErrors.dateOfBirth = value ? "" : "Date of Birth is required";
    default:
      break;
  }
  setErrors(newErrors);
};
const formValidation = async () => {
  const response = await createValidation({ data: formData });

  if (!response.success) {
    toast.error(response.message);
    console.log(response); 
    return false;
  }

  return true; 
};

    const [formToken,setformToken]=useState(null)
    const getToken = async (email: any, amount: any, data: any) => {
      if( (!IsToken || isAdmin) ){
  const isValid1 = await formValidation();
console.log(isValid1); 
      console.log(email)
      if(isValid1==false){
        return
      }
      }
  
      // Perform validation first
      const isValid = validateForm();
      if (isValid==false) {
        setIsFormVaild(false)
        
        return;
      }
 
    setIsFormVaild(true)
      setLoading(true); // Show spinner
    
      try {
        const response = await fetch(`${apiUrl}payment/request-payment-page`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, amount, data })
        });
    
        const result = await response.json();
        console.log('Token Response:', result);
    
        if (result.token) {
          setformToken(result.token);
        } else {
          // handle error case if token isn't returned
          toast.error(result.message || 'Failed to fetch token');
        }
    
      } catch (error) {
        console.error('Error fetching token:', error);
      } finally {
        setLoading(false); // Hide spinner
      }
    };
    

    const validateForm = () => {
      const newErrors: any = {};
    
     
    
      if (!formData.termsAccepted) {
     newErrors.terms = 'You must agree to the Terms & Conditions';
    }
    
      if (!IsToken || isAdmin) {
         if (!formData.first_name.trim()) newErrors.first_name = 'First Name is required';
            if (!formData.last_name.trim()) newErrors.last_name = 'Last Name is required';

if (typeof formData.phone !== 'string' || !formData.phone.trim()) {
  newErrors.phone = 'Phone is required';
}
        if (!formData.password) newErrors.password = 'Password is required';
        if (formData.password !== formData.confirmPassword) {
          newErrors.confirmPassword = 'Passwords do not match';
        }
      }
      if (!IsToken || isAdmin) {
        if (!formData.email.trim()) newErrors.email = 'Email is required';

        if (!formData.password) newErrors.password = 'Password is required';
        if (formData.password !== formData.confirmPassword) {
          newErrors.confirmPassword = 'Passwords do not match';
        }
        if(!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of Birth is required';
         if (!formData.is18OrOlder) {
        newErrors.is18OrOlder = 'Please select age status';
      }
    
      if (formData.is18OrOlder === 'yes') {
        if (!formData.guardianDetails.name.trim()) newErrors.guardianName = 'Parent name is required';
        if (!formData.guardianDetails.address.trim()) newErrors.guardianAddress = 'Parent address is required';
        if (!formData.guardianDetails.phone.trim()) newErrors.guardianPhone = 'Parent phone is required';
      }
      }
    
     
    
      if (Object.keys(newErrors).length === 0) {
        setErrors({});
        return true;
      } else {
        setErrors(newErrors);
        return false;
      }
    };
    


   
    

   const handleSubmit = async (transID: any = null) => {
 const isValid = validateForm();
  if (!isValid) {
    toast.error("Please correct the highlighted errors.");
    return;
  }
  setLoading(true);

  const date = new Date(selectedDate);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const formattedDate = `${day}-${month}-${year}`;

  const bookingDetails: any = {
    time: formData.time,
    date: formattedDate,
    cardName: cardName[selectedCard],
    cardDescription: cardDescription[selectedCard],
    cardPrize: newCardPrize?.[selectedCard] || cardPrize[selectedCard],
    state: selectedState,
  };

  const Token = Cookies.get("token");
  const userData: any = localStorage.getItem('data');
  console.log("userData hjhhjjjjjuue uhehubhhcuh uhuh",userData);
console.log("coupon Id " ,couponId);
  try {
    if (!Token || isAdmin) {
      const registrationData = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        countryCode: formData.countryCode,
        DOB: formData.dateOfBirth,
        ageVarified: formData.is18OrOlder,
        guardianDetails: formData.guardianDetails,
        SSN: formData.SSN,
        isAdmin: isAdmin,
      };
        console.log("registrationData", registrationData);
      const response = await SignUp({ data: registrationData });
      if (!response.success) {
        toast.error(response.message || "User registration failed.");
        setLoading(false);
        return;
      }
        if (response.success) {
        const d = {
          email: response.data.email || user.email,
          user_id: response.data._id || user._id,
          state: selectedState,
          settleAmount:newCardPrize?.[selectedCard] || cardPrize[selectedCard],
          appointment: JSON.stringify(bookingDetails),
          discountcouponId :couponId || null,
          isAdmin: true,
        };

        const appoint = await medicalInfo(d);
    if (appoint.success) {
      setAppointmentId(appoint.data._id); // Save appointment ID
      setShowModal(true);
  // Always save payment — transID may be null
 await savePayment(response.data._id, transID || null, appoint.data._id, couponId || null);

  if (response.token) {
    Cookies.set("token", response.token, {
      secure: true,
      sameSite: "Strict",
      expires: 1,
    });

    Cookies.set("role_id", response.data.role_id, {
      secure: true,
      sameSite: "Strict",
      expires: 1,
    });

    localStorage.setItem("data", JSON.stringify(response.data));
  }
 
  setIsIntakeModalOpen(true); // Open modal instead of redirecting


  //router.push('/');
  toast.success("Booking completed 🎉 Please complete the intake form to proceed.");
}

      }
    } else {
      const user = JSON.parse(userData);
      setUserEmail(user.email);
      const registrationData = {
        DOB: formData.dateOfBirth,
        first_name: formData.first_name,
        last_name: formData.last_name,
        phone: formData.phone,
        ageVarified: formData.is18OrOlder,
      guardianDetails: formData.guardianDetails,
        SSN: formData.SSN,
      };

      await SignUp({
        data: { ...registrationData, email: user.email },
      });

      const h = {
        email: user.email,
        user_id: user._id,
        state: selectedState,
          settleAmount:newCardPrize?.[selectedCard] || cardPrize[selectedCard],
        appointment: JSON.stringify(bookingDetails),
        discountcouponId :couponId || null,
         isAdmin: false,
      };

      const appoint = await medicalInfo(h);
      if (appoint.success) {
        if (transID) {
          await savePayment(user._id, transID, appoint.data._id, couponId);
        }
     
      }
         toast.success("Booking completed 🎉 Please complete the intake form to proceed.");
          router.push('/');
    }


  } catch (error) {
    console.error("Error in handleSubmit:", error);
    toast.error("Something went wrong. Please try again.");
  } finally {
    setLoading(false);
  }
};

    const getCoupon = async (code: string) => {
  const data = await GetcouponDetail(code);

  if (data.success) {
    const coupon = data.data;
    setCouponId(coupon?._id);
    setCouponData(coupon);

    const discountRatenew = parseFloat(coupon?.card_new?.discount_rate || "0");
    const discountRateRenew = parseFloat(coupon?.card_renewal?.discount_rate || "0");
    setDiscounts([discountRatenew, discountRateRenew]);

    const newCardPrize = cardPrize.map((priceStr: string, index: number) => {
      const price = parseFloat(priceStr);
      if (coupon.discount_type === "percentage") {
        const rate = index === 0 ? discountRatenew : discountRateRenew;
        return (price * (1 - rate / 100)).toFixed(2);
      } else {
        const rate = index === 0 ? discountRatenew : discountRateRenew;
        return (price - rate).toFixed(2);
      }
    });

    console.log("Original prices:", cardPrize);
    console.log("Discounted prices:", newCardPrize);

    setOldPrize(cardPrize);
    setNewCardPrize(newCardPrize);
  } else {
    toast.error(data.message);
  }
};

useEffect(() => {
  if (couponCode && cardPrize.length) {
    getCoupon(couponCode);
  }
}, [couponCode,cardPrize]);


    useEffect(() => {
      if (formToken) {
        const paymentPage = document.getElementById('divPage');
    
        // Click the "Continue to Payment" button after short delay
        const buttonClickTimer = setTimeout(() => {

 const divPageMainContainer: any = document.getElementById('divPageMain');
if (divPageMainContainer) {
  divPageMainContainer.style.backgroundColor = 'pink';
}




          const button = document.querySelector('.payment-btn') as HTMLButtonElement | null;
          if (button) {
            button.click();
            setTimeout(() => {
                setIsOpenPayment(null)
            }, 5000);
          } else {
            console.warn('payment-btn not found');
          }
        }, 100); // Trigger button fast
    
        // Hide the divPage (main form) after 5 seconds
        const hideDivPageTimer = setTimeout(() => {
          if (paymentPage) {
            paymentPage.style.display = 'none';
          }
        }, 5000); // Adjust as needed
    
 const cancelBtn =document.getElementById('cancelBtn');
if(cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      console.log("hello");
     window.location.reload();  // Reload parent page
    });
  }





        return () => {
          clearTimeout(buttonClickTimer);
          clearTimeout(hideDivPageTimer);
        };

     





      }
     
    }, [formToken]);
    
    useEffect(() => {
      const interval = setInterval(() => {
        const iframe = document.getElementById('iframeAuthorizeNet');
        if (iframe) {
          iframe.setAttribute('scrolling', 'yes'); // ✅ Set it here
          clearInterval(interval);
        }
      // }, 300); // Wait for iframe to load
      // const interval = setInterval(() => {
        // const iframe = document.getElementById('iframeAuthorizeNet');
     
        if (iframe && iframe.parentElement) {
          const parent = iframe.parentElement;
     
          // Remove margin styles
          parent.style.marginLeft = '0px';
          parent.style.marginTop = '0px';
          parent.style.marginBottom = '0px';
          parent.style.marginRight= '0px';
          parent.style.transform = 'translate(-50%, -50%)';
     
      
     
          clearInterval(interval);
        }
      }, 300); // Wait until iframe is injected
     
      return () => clearInterval(interval);
     
    }, [formToken]);
     

const savePayment = async (userID: any, transId: any, appointmentId: any, discountcouponId: any) => {
  if (!userID || !appointmentId) {
    console.warn("Missing userID or appointmentId. Aborting payment save.");
    return;
  }
console.log("Saving payment with userID:", userID, "transId:", transId, "appointmentId:", appointmentId, "discountcouponId:", discountcouponId);
  const res = await fetch(`${apiUrl}payment/get-transaction-detail`, {
    method: 'POST',
    body: JSON.stringify({
      user_id: userID,
      transId: transId || null,
      appontment_id: appointmentId,
      discountcouponId: discountcouponId || null
    }),
    headers: {
      'Content-Type': 'application/json'
    }
  });

  const result = await res.json();

  console.log("Save payment result:", result);

  if (result.success) {
    router.push('/');
  }
};






  return (
    <>
    
  {appointmentId && (
        <IntakeModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          appointmentId={appointmentId}
        />
      )}

      <div className="flex flex-col justify-center items-center bg-gray-200 min-h-[100vh]">
     {loading && <LoadingOverlay />}

        <div className="bg-white p-6 rounded-3xl  lg:my-7" >
        <div className="flex items-center mt-0 ">
  {currentStep > 1 && (
    <button
      onClick={prevStep}
      className="ms-2 md:hidden text-black border border-[#E0E0E0] px-5 py-2 rounded-md disabled:opacity-0"
    >
      Back
    </button>
  )}

  <div className="flex justify-center flex-grow me-4">
    {IsToken ? (
      <Link href="/">
        <img
           src="img/Group 9.png"
          alt="Company Logo"
          className="h-auto max-h-20"
        />
      </Link>
    ) : (
      <img
       src="img/Group 9.png"
        alt="Company Logo"
        className="h-20"
      />
    )}
  </div>
</div>


        <div className="w-full mt-5 px-4">
  <div className="flex flex-col md:flex-row items-center">
    {currentStep > 1 && (
     <button
  onClick={prevStep}
  className="hidden bg-[#034A3D] md:inline text-white border border-[#E0E0E0] w-24 rounded-md px-2 py-1.5 mb-4 md:mb-0 md:mr-4 disabled:opacity-0"
>
  Back
</button>

    )}
    <h2 className="text-xl sm:text-2xl lg:text-3xl text-center w-full">
      Book Your Appointment Now
    </h2>
  </div>
</div>


       
        {/* {IsToken && (
    <button
      onClick={() => router.back()}
      className="text-black border border-[#E0E0E0] rounded-md px-6 py-2 h-10"
    >
      Exit
    </button>

)} */}


            
           {/* Step Indicator */}
          <div className="flex flex-col mt-8 md:flex-row justify-center  items-center mb-10 space-y-4 md:space-y-0 w-auto">
            <div className="flex items-center ">
              <div className="flex flex-col items-center mt-2 md:mt-0 ">
                <div className={`w-12 gap-0 -me-5 md:-me-0 h-12 md:w-16 md:h-16 flex items-center justify-center rounded-full ${currentStep >= 1 ? 'bg-[#034A3D]' : 'bg-light-900'} text-white`}  >
                <img src="/img/fi_3596097.svg" alt="Step 1" />
                </div>
             <p className="text-sm md:ms-0 block whitespace-nowrap ms-2">Med Card</p>
              </div>
              <div className={`w-10 md:w-20 mb-6 h-[2px] ${currentStep >= 2 ? 'bg-[#034A3D]' : 'bg-gray-300'}`}></div>
              <div className="flex flex-col items-center">
                <div className={`w-12  h-12 md:w-16 md:h-16 flex items-center justify-center rounded-full ${currentStep >= 2 ? 'bg-[#034A3D]' : 'bg-gray-300'} text-white`} >
                    {currentStep>=2 ? <img src="/img/fi_3179068.png" alt="Step 2" />
                     : <img src="/img/fi_3179068.svg" alt="Step 2" />
                   }
                </div>
                <p className="text-xs md:text-sm h-5 w-12 text-center">Select State</p>
              </div>
              <div className={`w-8 md:w-20 mb-6 h-[2px] ${currentStep >= 3 ? 'bg-[#034A3D]' : 'bg-gray-300'}`}></div>
              <div className="flex flex-col items-center">
                <div className={`w-12 h-12 md:w-16 md:h-16 flex items-center justify-center rounded-full ${currentStep >= 3 ? 'bg-[#034A3D]' : 'bg-gray-300'} text-white`} >
                   {currentStep>=3 ? <img src='/img/fi_2886665.png' />:<img src="/img/calender.svg" alt="Step 3" />
                 }
                </div>
                <p className="text-xs md:text-sm">Time</p>
              </div>
              <div className={`w-8 md:w-20 mb-6 h-[2px] ${currentStep >= 4 ? 'bg-[#034A3D]' : 'bg-gray-300'}`}></div>
              <div className="flex flex-col items-center">
                <div className={`w-12 h-12 md:w-16 md:h-16 flex items-center justify-center rounded-full ${currentStep >= 4 ? 'bg-[#034A3D]' : 'bg-gray-300'} text-white`}
                  >
                 {currentStep>=4 ?<img src="/img/fi_3126647.png" alt="Step 4" />:<img src="/img/fi_3126647.svg" alt="Step 4" />
                 }
                </div>
                <p className="text-xs md:text-sm">Confirm</p>
              </div>
            </div>
          </div>
          

          {/* Step Content */}
          <div className="flex flex-col items-center ">
          
           {currentStep === 1 && (
 <div className="step-content px-4 py-2">
  <div className="flex flex-wrap justify-center gap-4 sm:gap-5">
   {cardName.map((name: any, index: any) => (
      <div key={index} className="w-full sm:w-auto mb-4">
        {/* Card */}
        <div
          className="w-full sm:min-w-[300px] sm:max-w-sm"
          onClick={() => handleCardSelect(index)}
        >
          <div
            className={`border rounded-lg p-4 shadow-md bg-white flex flex-col justify-between cursor-pointer transition-all duration-200
              h-[200px] sm:h-[225px] md:h-[180px] lg:h-[200px]
              ${selectedCard === index ? 'border-[#034A3D] border-2' : ''}`}
          >
            <div>
              <h3 className="text-lg sm:text-xs md:text-xl">{name}</h3>
              <p className="text-[#034A3D] mt-2 text-sm sm:text-base font-medium">
                {cardDescription[index]}
              </p>
            </div>
          </div>

          <div className="mt-[-30px] w-full">
            <div
              className={`flex justify-between items-center ${
                selectedCard === index ? 'bg-[#034A3D]' : 'bg-[#333333]'
              } text-white p-2 rounded-b-lg`}
            >
              <span className="flex items-center space-x-1 text-xs sm:text-sm">
                <img src="img/fi_1827379.svg" alt="icon" className="w-4 h-4" />
                <span>{cardTimeSlot[index]}</span>
              </span>

              {/* ✅ Price Display */}
              <span className="font-bold text-sm sm:text-base flex items-center space-x-2">
                <span>${newCardPrize?.[index] || cardPrize[index]}</span>
                {/* {newCardPrize?.[index] && (
                  <span className="line-through text-red-300 text-xs">
                    ${cardPrize[index]}
                  </span>
                )} */}
              </span>
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
</div>

)}





           {currentStep === 2 && (
        <div className="step-content px-6 md:px-40 lg:w-[793px] w-full">
          {/* Dropdown */}
          <div className="flex justify-center">
          <select
            value={selectedState ?? ""}
            onChange={handleSelectChange}
            className="mb-6 w-72 max-w-md px-4 py-2 border rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#034A3D]"
          >
            <option value="" >
              Select a state
            </option>
            {location?.map((state: string, index: number) => {
              const formattedState =
                state
              return (
                <option key={index} value={state}>
                  {formattedState}
                </option>
              );
            })}
          </select>
          </div>

          {/* Show selected state card */}
          {selectedState && (
            <div
              className="border border-[#034A3D] border-1 rounded-lg py-8 px-12 shadow-md bg-white w-52 mx-auto  flex flex-col items-center text-center h-[150px]"
              role="region"
              aria-live="polite"
            >
              <h3 className="text-md md:text-md">
                {/* {selectedState.charAt(0).toUpperCase() +
                  selectedState.slice(1).toLowerCase()} */}
                  {selectedState}
              </h3>
              <button
     onClick={handleNext} // your next step handler here
      className="bg-[#034A3D] text-sm text-white px-6 py-2 mt-4 rounded-md hover:bg-[#022f23] transition"
    >
      Select
    </button>
            </div>
          )}

          {/* Next button */}
         
        </div>
      )}

 {currentStep === 3 && (
  <div className="step-content">
    <div className="lg:w-[793px] w-full">
      {/* Month Selector + Week Navigation */}
      <div className="flex justify-between items-center mb-4">
        <div className="relative w-64">
          <label
            className="absolute -top-2 left-3 bg-white text-black text-xs px-1 mb-5"
            style={{ zIndex: "999" }}
          >
            Select Month
          </label>
          <DatePicker
            className="w-full py-2 pl-3 pr-10 border rounded-md bg-white text-black border-gray-300 focus:outline-none cursor-pointer"
            selected={selectedMonth}
            onChange={(date) => {
              setSelectedMonth(date);
              setSelectedDate(null);
              setAvailableSlot('');
            }}
            dateFormat="MMMM yyyy"
            showMonthYearPicker
            minDate={startOfCurrentMonth}
            filterDate={(date) => date >= startOfCurrentMonth}
            placeholderText="Select Month"
          />
          <img
            src="/img/calender.svg"
            alt=""
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none"
          />
        </div>

        {/* Navigation Arrows */}
        <div className="flex justify-end gap-3 items-center">
          <button
            onClick={() => {
              handlePrevWeek(); // ✅ Correctly called
              setSelectedDate(null);
            }}
            className="px-3 py-1 border rounded text-sm hover:bg-gray-100"
          >
            <img
              src="/img/leftarrow.png"
              alt="Previous Week"
              style={{ width: "25px", height: "25px" }}
            />
          </button>

          <button
            onClick={() => {
              handleNextWeek(); // ✅ Correctly called
              setSelectedDate(null);
            }}
            className="px-3 py-1 border rounded text-sm hover:bg-gray-100"
          >
            <img
              src="/img/rightarrow.png"
              alt="Next Week"
              style={{ width: "25px", height: "25px" }}
            />
          </button>
        </div>
      </div>

      {/* Visible Days Grid */}
      <div className="grid grid-cols-4 md:grid-cols-7 lg:grid-cols-7 gap-2 text-center mb-4 min-h-[0] min-w-[300px]">
     {visibleDays.map((date, index) => {
  const isSelected = selectedDate && selectedDate.toString() === date.toString();
  const hasSelectedDate = !!selectedDate;

  // Filter available slots for this day
  const daySlots = filteredSlots?.filter(slot => !slot.booked) || [];
  const availableCount = daySlots.length;

  return (
    <div
      key={index}
      onClick={() => handleChange1(date)}
      className={`border rounded cursor-pointer w-full p-2 transition-all ${
        isSelected ? "border-2 border-[#034A3D]" : "border border-gray-300"
      }`}
    >
      <p className="text-sm mt-2">{format(date, "EEE")}</p>
      <p className="text-xl md:text-2xl lg:text-3xl font-bold">{format(date, "dd")}</p>

      {hasSelectedDate ? (
        isSelected ? (
          availableCount > 0 ? (
            <div className="flex justify-center items-center gap-1 mt-4">
              <span className="w-2 h-2 lg:w-3 lg:h-3 rounded-full bg-[#72C173]"></span>
              <p className="text-green-600 text-sm">Slots {availableCount}</p>
            </div>
          ) : (
            <div className="flex justify-center items-center gap-1 mt-4">
              <span className="w-2 h-2 lg:w-3 lg:h-3 rounded-full bg-red-600"></span>
              <p className="text-red-600 text-sm">Slots 0</p>
            </div>
          )
        ) : (
          <p className="mt-6 text-[#333333]">-</p>
        )
      ) : (
        <p className="mt-6 text-[#999999]">-</p>
      )}
    </div>
  );
})}

      </div>

      {/* Time Slots */}
      {userHasSelectedDate && selectedDate && (
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-2 gap-y-3 mb-6">
          {isWeekend(selectedDate).map((slot: any, index: any) => {
            const slotStartTime = slot.split("-")[0].trim();
            const isAvailable = filteredSlots?.some(
              (val: any) => val.time === slotStartTime && !val.booked
            );
            const isSelected = index === indexd;


            return (
              <button
                type="button"
                key={index}
                disabled={!isAvailable}
                onClick={() => {
                  if (isAvailable) {
                    handleTimeSelect(slot);
                    setIndex(index);
                  }
                }}
                className={`border p-2 rounded text-xs lg:text-sm ${
                  !isAvailable
                    ? "bg-red-100 text-red-600 border-red-500 cursor-not-allowed"
                    : ""
                } ${isSelected ? "border-[#034A3D] bg-[#f0f0f0]" : ""}`}
              >
                {slot}
              </button>
            );
          })}
        </div>
      )}
    </div>
  </div>
)}


 

            {currentStep === 4 && (
              <div className="step-content">
               <div className="lg:w-[793px] w-full">

 
      <div className=' grid grid-cols-1 md:grid-cols-2 gap-6'>
        
      <div className='col'>
   

<div className="relative mb-6">
    <input
        type="text"
        id="first_name"
        name="first_name"
         value={formData.first_name}
        onChange={handleChange}
        placeholder=" "
        className="peer w-full border border-gray-300 px-3 pt-4 pb-2 rounded-md text-gray-900 focus:border-[#034A3D] focus:ring-1 focus:ring-[#034A3D] outline-none"
        autoComplete="off"  
 />
    <label
        htmlFor="first_name"
        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-base transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-gray-500 peer-placeholder-shown:text-base peer-focus:top-0 peer-focus:text-sm peer-focus:text-[#034A3D] peer-valid:top-0 peer-valid:text-sm peer-valid:text-[#034A3D] bg-white px-1"
    >
        First Name
    </label>
    {errors.first_name && <p className="text-red-500 text-sm">{errors.first_name}</p>}
</div>
 <div className="relative mb-6">
 <input
        type="text"
        id="last_name"
        name="last_name"
        value={formData.last_name}
        onChange={handleChange}
        placeholder=" "
        className="peer w-full border border-gray-300 px-3 pt-4 pb-2 rounded-md text-gray-900 focus:border-[#034A3D] focus:ring-1 focus:ring-[#034A3D] outline-none"
        autoComplete="off"  
 />
    <label
        htmlFor="last_name"
        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-base transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-gray-500 peer-placeholder-shown:text-base peer-focus:top-0 peer-focus:text-sm peer-focus:text-[#034A3D] peer-valid:top-0 peer-valid:text-sm peer-valid:text-[#034A3D] bg-white px-1"
    >
        Last Name
    </label>
    {errors.last_name && <p className="text-red-500 text-sm">{errors.last_name}</p>}
</div>



{IsToken && !isAdmin ?
<>

 <div className="relative mb-6">
 <input
     type='email'
     id="email"
     name="email"
     value={user.email}
     onChange={handleChange}
     placeholder=" "
     className="peer w-full border border-gray-300 px-3 pt-4 pb-2 rounded-md text-gray-900 focus:border-[#034A3D] focus:ring-1 focus:ring-[#034A3D] outline-none"
autoComplete="off"
/>
 <label
     htmlFor="email"
     className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-base transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-gray-500 peer-placeholder-shown:text-base peer-focus:top-0 peer-focus:text-sm peer-focus:text-[#034A3D] peer-valid:top-0 peer-valid:text-sm peer-valid:text-[#034A3D] bg-white px-1"
 >
     Email
 </label>
</div>

</>
:
<>
<div className="relative mb-6">
    <input
        type='email'
        id="email"
        name="email"
        value={formData.email}
        onChange={handleChange}
        placeholder=" "
        className="peer w-full border border-gray-300 px-3 pt-4 pb-2 rounded-md text-gray-900 focus:border-[#034A3D] focus:ring-1 focus:ring-[#034A3D] outline-none"
   autoComplete="off"
   />
    <label
        htmlFor="email"
        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-base transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-gray-500 peer-placeholder-shown:text-base peer-focus:top-0 peer-focus:text-sm peer-focus:text-[#034A3D] peer-valid:top-0 peer-valid:text-sm peer-valid:text-[#034A3D] bg-white px-1"
    >
        Email
    </label>
    {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
</div>
</>
}
{!IsToken || isAdmin ? 
<>
<div className="relative mb-6">
    <input
        type="password"
        id="password"
        name="password"
        value={formData.password}
        onChange={handleChange}
        placeholder=" "
        className="peer w-full border border-gray-300 px-3 pt-4 pb-2 rounded-md text-gray-900 focus:border-[#034A3D] focus:ring-1 focus:ring-[#034A3D] outline-none"
        autoComplete="off"         
   />
    <label
        htmlFor="password"
        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-base transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-gray-500 peer-placeholder-shown:text-base peer-focus:top-0 peer-focus:text-sm peer-focus:text-[#034A3D] peer-valid:top-0 peer-valid:text-sm peer-valid:text-[#034A3D] bg-white px-1"
    >
        Enter Password
    </label>
    {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
</div>

<div className="relative mb-6">
    <input
        type="password"
        id="confirmPassword"
        name="confirmPassword"
        value={formData.confirmPassword}
        onChange={handleChange}
        placeholder=" "
        className="peer w-full border border-gray-300 px-3 pt-4 pb-2 rounded-md text-gray-900 focus:border-[#034A3D] focus:ring-1 focus:ring-[#034A3D] outline-none"
        autoComplete="off"
   />
    <label
        htmlFor="conpassword"
        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-base transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-gray-500 peer-placeholder-shown:text-base peer-focus:top-0 peer-focus:text-sm peer-focus:text-[#034A3D] peer-valid:top-0 peer-valid:text-sm peer-valid:text-[#034A3D] bg-white px-1"
    >
        Confirm Password
    </label>
    {errors.confirmPassword && <p className="text-red-500 text-sm">{errors.confirmPassword}</p>}
</div> </>: ''
}

<div className="relative mb-6 flex items-center border border-gray-300 rounded-md focus-within:border-[#034A3D] focus-within:ring-1 focus-within:ring-[#034A3D]">
    <select
        id="country-code"
        className="bg-gray-100 border-r border-gray-300 px-3 py-2 rounded-l-md outline-none focus:bg-white"
     >
        <option defaultValue="+1">🇺🇸 +1</option>
        <option value="+44">🇬🇧 +44</option>
        <option value="+91">🇮🇳 +91</option>
        <option value="+61">🇦🇺 +61</option>
        <option value="+81">🇯🇵 +81</option>
    </select>

    <div className="relative flex-1">
        <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            autoComplete="off" 
            placeholder=" "
            className="peer w-full px-3 pt-4 pb-2 text-gray-900 bg-white border-none rounded-r-md outline-none focus:ring-0"
        />
        <label
            htmlFor="phone"
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-base transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-gray-500 peer-focus:top-0 peer-focus:text-sm peer-focus:text-[#034A3D] peer-valid:top-0 peer-valid:text-sm peer-valid:text-[#034A3D] bg-white px-1"
        >
            Phone
        </label>
        
    </div>

</div>


{errors.phone && <p className="text-red-500 text-sm">{errors.phone}</p>}




{/* {[selectedState]} */}
{selectedState == "west virginia" && (
    <div className="relative mb-6 w-full mt-6">
      <input
        type="text"
        name="SSN"
        value={formData.SSN}
        onChange={handleChange}
        className="peer w-full border border-gray-300 px-3 pt-4 pb-2 rounded-md text-gray-900 bg-white focus:border-[#034A3D] focus:ring-1 focus:ring-[#034A3D] outline-none appearance-none"
        placeholder=" "
      />
      <label
        htmlFor="SSN"
        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-base transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-gray-500 peer-placeholder-shown:text-base peer-focus:top-0 peer-focus:text-sm peer-focus:text-[#034A3D] peer-valid:top-0 peer-valid:text-sm peer-valid:text-[#034A3D] bg-white px-1"
      >
        Social Security Number
      </label>
      {errors.SSN && <p className="text-red-500 text-sm mt-1">{errors.SSN}</p>}
    </div>

)}





{/* {IsToken && !isAdmin ? ( */}

 
    {/* <div className="relative w-full border border-gray-300 mb-6 mt-6">
     <DatePicker
  id="dateOfBirth"
  ref={(ref: any) => (inputRef.current = ref)}
  selected={
    formData.dateOfBirth && !isNaN(new Date(formData.dateOfBirth).getTime())
      ? new Date(formData.dateOfBirth)
      : null
  }
  onChange={(date) =>
    setFormData((prev: any) => ({
      ...prev,
       dateOfBirth: date
      ? date.toISOString().split("T")[0] // e.g. "2025-09-18"
      : "",
    }))
  }
  dateFormat="MM-dd-yyyy"
  placeholderText="Select date of birth"
  showMonthDropdown
  showYearDropdown
  dropdownMode="scroll"
  yearDropdownItemNumber={100}
  scrollableYearDropdown
  minDate={new Date(1920, 0, 1)}
  maxDate={new Date()}
  readOnly
  className="z-10 w-full h-12 text-base pl-4 pr-12 pt-4 pb-2 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-0 focus:border-transparent"
/>


      <label
        htmlFor="dateOfBirth"
        className="absolute left-3 top-[-10px] text-sm text-[#034A3D] bg-white px-1"
      >
        Date of Birth
      </label>

      <div
        className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer"
        onClick={() => inputRef.current?.setFocus()}
      >
        <img src="/img/calender.svg" alt="Calendar Icon" className="w-5 h-5" />
      </div>
    </div> */}
<div className="relative w-full border border-gray-300 mb-6 mt-6">
  <DatePicker
    id="dateOfBirth"
    ref={inputRef} // ✅ simpler and works
    selected={
      formData.dateOfBirth && !isNaN(new Date(formData.dateOfBirth).getTime())
        ? new Date(formData.dateOfBirth)
        : null
    }
   
    // onChange={(date) =>
    //   setFormData((prev: any) => ({
    //     ...prev,
    //     dateOfBirth: date
    //       ? date.toISOString().split("T")[0]
    //       : "",
    //   }))
    // }
    onChange={(date) => {
  if (!date) {
    setFormData((prev) => ({ ...prev, dateOfBirth: "" }));
    return;
  }

  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

  setFormData((prev) => ({
    ...prev,
    dateOfBirth: localDate,
  }));
}}

    dateFormat="MM-dd-yyyy"
    placeholderText="Select date of birth"
    showMonthDropdown
    showYearDropdown
    dropdownMode="scroll"
    yearDropdownItemNumber={100}
    scrollableYearDropdown
    minDate={new Date(1920, 0, 1)}
    maxDate={new Date()}
    className="z-10 w-full h-12 text-base pl-4 pr-12 pt-4 pb-2 cursor-pointer rounded-md bg-white text-gray-900 focus:outline-none focus:ring-0 focus:border-transparent"
    onChangeRaw={(e:any) => e.preventDefault()} // ⛔ disable typing
    readOnly={true} // ✅ important — allows click but no typing
    shouldCloseOnSelect={true}
    open={isCalendarOpen} // 👈 control manually if needed
    onClickOutside={() => setIsCalendarOpen(false)}
    onSelect={() => setIsCalendarOpen(false)}
    onFocus={() => setIsCalendarOpen(true)} // opens when clicked
  />

  <label
    htmlFor="dateOfBirth"
    className="absolute left-3 top-[-10px] text-sm text-[#034A3D] bg-white px-1 "
  >
    Date of Birth
  </label>

  <div
    className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer"
    onClick={() => {
      inputRef.current?.setFocus(); // ✅ this works
      setIsCalendarOpen(true);
    }}
  >
    <img src="/img/calender.svg" alt="Calendar Icon" className="w-5 h-5" />
  </div>
</div>

    {errors.dateOfBirth && (
      <p className="text-red-500 text-sm mt-0">{errors.dateOfBirth}</p>
    )}
  {/* </>
)} */}


{/* {(IsToken && !isAdmin)  ?( */}
 
                          <div className="mt-6">
                                <label className="block font-medium text-xl text-[#333333] mb-4">Are you creating account for a minor?</label>
                                <div className="flex gap-4 border border-[#E0E0E0] rounded-md py-4 px-5">
                                    <label className="flex items-center">
                                        <input
                                            type="radio"
                                            name="is18OrOlder"
                                            value="yes"
                                            className="mr-2"
                                            checked={formData.is18OrOlder === "yes"}
                                            onChange={handleChange}
                                        /> Yes
                                    </label>
                                    <label className="flex items-center"></label>
                                        <input
                                            type="radio"
                                            name="is18OrOlder"
                                            value="no"
                                            className="mr-2"
                                            checked={formData.is18OrOlder === "no"}
                                            onChange={handleChange}
                                        /> No
                                    </div>
                                    {errors.is18OrOlder && <p className="text-red-500 text-sm">{errors.is18OrOlder}</p>}
                            </div>
                             {formData.is18OrOlder === "yes" && (
                                <div className="mt-6">
                                    <label className="block font-medium text-xl text-[#333333] mb-4 mt-5">Guardian Details</label>
                                    <div className="space-y-4">
                                        <div className="relative mb-6">
                                  <input
                                 type="text"
                               id="parentname"
                             name="guardianDetails.name"
                            value={formData.guardianDetails.name}
                              onChange={handleChange}
                             placeholder=" "
                               className="peer w-full border border-gray-300 px-3 pt-4 pb-2 rounded-md text-gray-900 focus:border-[#034A3D] focus:ring-1 focus:ring-[#034A3D] outline-none"
                   autoComplete="off"  
 />
    <label
        htmlFor="parentname"
        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-base transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-gray-500 peer-placeholder-shown:text-base peer-focus:top-0 peer-focus:text-sm peer-focus:text-[#034A3D] peer-valid:top-0 peer-valid:text-sm peer-valid:text-[#034A3D] bg-white px-1"
    >
       Parents Name
    </label>
    {errors.guardianName && <p className="text-red-500 text-sm">{errors.guardianName}</p>}
</div>




                                        <div className="relative mb-6">
                                  <input
                                 type="text"
                               id="parentaddress"
                             name="guardianDetails.address"
                            value={formData.guardianDetails.address}
                              onChange={handleChange}
                             placeholder=" "
                               className="peer w-full border border-gray-300 px-3 pt-4 pb-2 rounded-md text-gray-900 focus:border-[#034A3D] focus:ring-1 focus:ring-[#034A3D] outline-none"
                   autoComplete="off"  
 />
    <label
        htmlFor="parentaddress"
        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-base transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-gray-500 peer-placeholder-shown:text-base peer-focus:top-0 peer-focus:text-sm peer-focus:text-[#034A3D] peer-valid:top-0 peer-valid:text-sm peer-valid:text-[#034A3D] bg-white px-1"
    >
       Parents Address
    </label>
    {errors.guardianAddress && <p className="text-red-500 text-sm">{errors.guardianAddress}</p>}
</div>




    <div className="relative mb-6 flex items-center border border-gray-300 rounded-md focus-within:border-[#034A3D] focus-within:ring-1 focus-within:ring-[#034A3D]">
    <select
        id="country-code"
        className="bg-gray-100 border-r border-gray-300 px-3 py-2 rounded-l-md outline-none focus:bg-white"
        value={formData.countryCode}
        onChange={(e) => setFormData({ ...formData, countryCode: e.target.value })}
     >
        <option defaultValue="+1">🇺🇸 +1</option>
        <option value="+44">🇬🇧 +44</option>
        <option value="+91">🇮🇳 +91</option>
        <option value="+61">🇦🇺 +61</option>
        <option value="+81">🇯🇵 +81</option>
    </select>

    <div className="relative flex-1">
        <input
            type="tel"
             id="parentphone"
           name="guardianDetails.phone"
            value={formData.guardianDetails.phone}
            onChange={handleChange}
            placeholder=" "
            autoComplete="off" 
            className="peer w-full px-3 pt-4 pb-2 text-gray-900 bg-white border-none rounded-r-md outline-none focus:ring-0"
        />
        <label
           htmlFor="parentphone"
            className="absolute mb-3 left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-base transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-gray-500 peer-focus:top-0 peer-focus:text-sm peer-focus:text-[#034A3D] peer-valid:top-0 peer-valid:text-sm peer-valid:text-[#034A3D] bg-white px-1"
        >
           Parent Phone
        </label>
    </div>

</div>
            {errors.guardianPhone && <p className="text-red-500 text-sm">{errors.guardianPhone}</p>}
                                </div>
                                </div>
                            )}


{/* Age Verification */}



  {/* Guardian Details (Only show if under 18) */}
                           

 

  </div>
    
      <div className='col'>
      <div className="border border-gray-300 rounded-lg p-5 bg-gray-50">
          <h3 className="text-2xl text-[#333333] font-semibold">
          {cardName[selectedCard]}
          </h3>
          <p className="text-sm text-[#034A3D] font-medium mt-2">
              {cardDescription[selectedCard]}
          </p>

          <div className="mt-5 text-sm">
              <p className="flex">
                  <span className="font-medium w-24 text-sm">Date:</span>
                  <span className="text-base font-normal">{selectedDate && <span>{selectedDate.toLocaleDateString('en-US',options)}</span>}
                <span className='ms-2'>{
                  formData.time
                  }</span> 
                    </span>
              </p>
              <p className="flex my-4">
                  <span className="font-medium w-24 text-sm">State:</span>
                  <span className="text-base font-normal">{[selectedState]}</span>
              </p>
              <p className="flex">
                  <span className="font-medium w-24 text-sm">Item:</span>
                  <span className="text-base font-normal">{cardName[selectedCard]}</span>
              </p>
          </div>
         <div className="mt-4 py-3 text-lg font-semibold flex items-center">
  <span>Total for booking:</span>

  {newCardPrize?.[selectedCard] ? (
    <>
      {/* ✅ Discounted Price */}
      <span className="text-green-700 pl-3">
        ${newCardPrize[selectedCard]}
      </span>

      {/* ✅ Discount Info */}
      {couponData?.discount_type === "percentage" ? (
        <span className="text-sm text-green-700 pl-2">
          ({discountPercentage}% off)
        </span>
      ) : (
        <span className="text-sm text-green-700 pl-2">
          (${discountPercentage} off)
        </span>
      )}
    </>
  ) : (
    // ✅ Original Price (no discount)
    <span className="text-green-700 pl-3">
      ${cardPrize?.[selectedCard]}
    </span>
  )}
</div>







          <div className="mt-5 flex items-start">
                  <input
                      type="checkbox"
                      name="termsAccepted"
                      checked={formData.termsAccepted}
                      onChange={handleChange}
                      className="mt-1"
                  />
                  <p className="ml-2 text-sm">
                      I agree with{" "}
                     <a
  href="https://mmj-docs.com/term-conditions/"
  target="_blank"
  rel="noopener noreferrer"
  className="text-sm underline"
>
  Terms & Conditions*
</a>

                  </p>
              </div>
              {errors.terms && <p className="text-red-500 text-sm mt-1">{errors.terms}</p>}
              {/* <HostedForm authData={authData} onSubmit={handleSubmit} /> */}
            
        
      </div>
      </div>
      </div>
      
     {(formToken && !isAdmin && checkSlots) &&(
      
  <AcceptHosted
    formToken={formToken}
    integration="iframe"
    onTransactionResponse={(response: any) => {
      console.log("Transaction Response: ", response);
      if (response.transId) {
        setformToken(null);

        const email = IsToken ? userEmail : formData.email;
        fetchPaymentSuccess({ response, email });
        create_paymet_profile(response.transId);
        handleSubmit(response.transId);
      }
    }}
    onResize={(width, height) => {
      const iframe = document.querySelector("iframe[name='paymentIframe']") as HTMLIFrameElement;
      if (iframe) {
        iframe.style.width = `${width}px`;
        iframe.style.height = `${height}px`;
      }
    }}
  >
    <div className="mt-10 w-full bg-green-800 text-white py-2 text-center rounded-md">
      <AcceptHosted.Button className="payment-btn">
        Continue to Payment
      </AcceptHosted.Button>
    </div>

    <AcceptHosted.IFrameBackdrop />
    <AcceptHosted.IFrameContainer>
      {loading && <LoadingOverlay />}
      <AcceptHosted.IFrame />
    </AcceptHosted.IFrameContainer>
  </AcceptHosted>
)
}

      <button
  id="myForm"
  onClick={() => {
  const selectedPrice = newCardPrize?.[selectedCard] || cardPrize[selectedCard];

  if (isAdmin) {
    handleSubmit(); // Admins skip payment and go directly to submission
  } else {
    getToken(formData.email, selectedPrice, JSON.stringify(formData));
  }
}}

  type="submit"
  className={`mt-10 w-full py-2 rounded-md text-white transition-colors duration-300 
    ${errors != null ? 'bg-green-800 hover:bg-green-900' : 'bg-green-300 cursor-not-allowed'}`}
>
  {loading ? (
    <div className="flex items-center justify-center">
      <svg className="animate-spin h-5 w-5 mr-2 text-white" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
      </svg>
      Loading...
    </div>
  ) : (
    "Continue"
  )}
</button>

  </div>

              </div>
            )}
          </div>
        </div>
      </div>


    </>
  );
}