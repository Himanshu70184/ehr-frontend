
import { configureStore } from '@reduxjs/toolkit';
import counterReducer from './roleSlice';
import stateReducer from './stateSlice';
import appointmentResducer from './appointmentSlice';
import doctorReducer from './doctorSlice';
import staffReducer from './staffSlice';
import patientReducer from './patientSlice';
import userAppointmentReducer from './userAppointmentSlice';
import notesReducer from './noteSlice';
import docAllAppoint from './docAllappointments';
import StatisticsReducer from './statisticsSlice';
import SummaryReducer from './summarySlice';
import revenueReducer from './revenueSlice';
import adminAppointmentReducer from './admindashboardSlice';
import doctorDashbordReducer from './doctorDashboardSlice';
import doctorStatisticsReducer from './docotoStatisticsSlice';
import permissions from './staffpermissions';
import doctorsData from './alldoctordataSlice';
import medCardDetail from './medcardSlice';
import LeadReducer from './leadSlice';
export const store = configureStore({
  reducer: {
    roles: counterReducer,
    states: stateReducer,
    appointments:appointmentResducer,
    doctors:doctorReducer,
    staffs:staffReducer,
    patients:patientReducer,
    Userappointments:userAppointmentReducer,
    notes:notesReducer,
    docAllAppointment:docAllAppoint,
    statistics:StatisticsReducer,
    summary:SummaryReducer,
    revenue:revenueReducer,
    adminAppointmentReducer:adminAppointmentReducer,
    doctorDashboardReducer:doctorDashbordReducer,
    doctorStatisticsReducer:doctorStatisticsReducer,
    staffpermissions:permissions,
    doctorsData:doctorsData,
    medCardDetail:medCardDetail,
    leads:LeadReducer,
    
  },
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
