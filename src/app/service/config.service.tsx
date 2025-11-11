import { environment } from "@/src/app/environment/environment"
import Cookies from 'js-cookie';

//#######################Sign UP / Register################################//
export const SignUp=async (data:any)=>{
    const apiurl=`${environment.apiURL}auth/create`;
    try{
        const response=await fetch(apiurl,{
            method:'POST',
            headers:{
                'Content-Type':"application/json",

            },
            body: JSON.stringify(data),
        })
        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    }catch (error) {
        console.error('Error during sign-up:', error);
        throw error; 
    }
};



//############################ Login#########################################//

export const signIn = async (data: any) => {
    const apiurl = `${environment.apiURL}auth/login`;
    try {
        const response = await fetch(apiurl, {
            method: 'POST', 
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data), 
        });
 
        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during sign-up:', error);
        throw error; 
    }
};

//#################################Forget Password##################################//

export const forgetPassword=async(data:any)=>{
    const apiurl = `${environment.apiURL}auth/forgot-password`;
    try {
    const response=await fetch(apiurl,{
        method:'POST',
        headers: {
            'Content-Type': 'application/json',
        }, 
        body: JSON.stringify(data), 

    });
    if (response.ok) {
        const result = await response.json();
        return result; 
    } else {
        const result = await response.json();
        return result;
    }
} catch (error) {
    console.error('Error during sign-up:', error);
    throw error; 
}
    
};

//############################### Verify Otp ##############################################//
export const verifyOtpAndChangePassword=async(data:any)=>{
    const apiurl = `${environment.apiURL}auth/verify-code`;
    try {
    const response=await fetch(apiurl,{
        method:'POST',
        headers: {
            'Content-Type': 'application/json',
        }, 
        body: JSON.stringify(data), 

    });
    if (response.ok) {
        const result = await response.json();
        return result; 
    } else {
        const result = await response.json();
        return result;
    }
} catch (error) {
    console.error('Error during sign-up:', error);
    throw error; 
}
};



//################################## Reset Password ##################################//
export const resetPassword=async(data:any)=>{
    const apiurl = `${environment.apiURL}auth/reset-password`;
    try {
    const response=await fetch(apiurl,{
        method:'POST',
        headers: {
            'Content-Type': 'application/json',
        }, 
        body: JSON.stringify(data), 

    });
    if (response.ok) {
        const result = await response.json();
        return result; 
    } else {
        const result = await response.json();
        return result;
    }
} catch (error) {
    console.error('Error during sign-up:', error);
    throw error; 
}


}

//######################################### Get User ##################################//
export const getUser=async()=>{
    const apiurl = `${environment.apiURL}misc/get-users`;
    try{
        const response = await fetch(apiurl, {
            method: 'GET',
        });
        if (response.ok) {
            const result = await response.json();
            return result;  
        } else {
            throw new Error('Failed to fetch profile data');
        }
    } catch (error) {
        console.error('Error fetching profile data:', error);
        return null; 
    }
    }


    //############################################ Get Roles #####################################//
    export const getRoles=async()=>{
        const apiurl = `${environment.apiURL}misc/roles`;
        try{
            const response = await fetch(apiurl, {
                method: 'GET',
            });
            if (response.ok) {
                const result = await response.json();
                return result;  
            } else {
                throw new Error('Failed to fetch profile data');
            }
        } catch (error) {
            console.error('Error fetching profile data:', error);
            return null; 
        }
        }


//##################### Get States #####################################################//

        export const getStates=async()=>{
            const apiurl = `${environment.apiURL}misc/states`;
        //   const token=Cookies.get('token');
            try{
                const response = await fetch(apiurl, {
                    method: 'GET',
                    headers: {
                        // Authorization: `Bearer ${token}`,
                    },
                });
                if (response.ok) {
                    const result = await response.json();
                    return result;  
                } else {
                    throw new Error('Failed to fetch states data');
                }
            } catch (error) {
                console.error('Error fetching states data:', error);
                return null; 
            }
            }

//#############################Create States####################################################
export const createState=async(data:any)=>{
    const apiurl = `${environment.apiURL}misc/create-states`;
    try {
    const response=await fetch(apiurl,{
        method:'POST',
        headers: {
            'Content-Type': 'application/json',
        }, 
        body: JSON.stringify(data), 

    });
    if (response.ok) {
        const result = await response.json();
        return result; 
    } else {
        const result = await response.json();
        return result;
    }
} catch (error) {
    console.error('Error during sign-up:', error);
    throw error; 
}


}
//##################################### update States######################################

  export const updateStates = async (data:any) => {
    const apiUrl = `${environment.apiURL}misc/update-states`; // Fixed double slash
  
    try {
      const response = await fetch(apiUrl, {
        method: 'POST', // Use DELETE for a deletion request
        headers: {
          'Content-Type': 'application/json',
        },
           body: JSON.stringify(data), 
      });
  
      const result = await response.json();
  
      if (!response.ok) {
        console.error('Delete failed:', result.message || result);
        throw new Error(result.message || 'Delete request failed');
      }
  
      return result;
    } catch (error) {
      console.error('Error during delete submission:', error);
      throw error;
    }
  };

  //############################################ Delete State######################

 export const deleteStates = async (data: any) => {
    const apiUrl = `${environment.apiURL}misc/remove-state`; // Fixed double slash
  
    try {
      const response = await fetch(apiUrl, {
        method: 'POST', // Use DELETE for a deletion request
        headers: {
          'Content-Type': 'application/json',
        },
         body: JSON.stringify(data), 
      });
  
      const result = await response.json();
  
      if (!response.ok) {
        console.error('Delete failed:', result.message || result);
        throw new Error(result.message || 'Delete request failed');
      }
  
      return result;
    } catch (error) {
      console.error('Error during delete submission:', error);
      throw error;
    }
  };



//##############################Medical Info ############################################//

export const medicalInfo = async (data:any) => {
    const apiurl = `${environment.apiURL}appointments/`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            body:JSON.stringify(data), // Pass the FormData directly here
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
};
//upload-intak
export const uploadIntack = async (data:any) => {
    const apiurl = `${environment.apiURL}appointments/upload-intak`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            body:data, // Pass the FormData directly here
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
};
//upload-Document-Id-Proof
export const uploadDocument = async (data:any) => {
    const apiurl = `${environment.apiURL}appointments/upload-intak-document`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            body:data, // Pass the FormData directly here
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
};

//######################################## Appoinments Details#########################################//

export const appointmentDetails=async()=>{
    const apiUrl=`${environment.apiURL}appointments/all`;
    try{
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                // Authorization: `Bearer ${token}`,
            },
        });
        if (response.ok) {
            const result = await response.json();
            return result;  
        } else {
            throw new Error('Failed to fetch profile data');
        }          
    } catch (error) {
        console.error('Error fetching profile data:', error);
        return null; 
    }
}


//############View Appointment Detail ####################################################// 
 export const appointmentData=async(id: string)=>{
    const apiUrl = `${environment.apiURL}admin/get-single-user/${id}`;
    try{
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                // Authorization: `Bearer ${token}`,
            },
        });
        if (response.ok) {
            const result = await response.json();
            
            return result;  
        } else {
            throw new Error('Failed to fetch profile data');
        }          
    } catch (error) {
        console.error('Error fetching profile data:', error);
        return null; 
    }
 }

//################## Get Doctors########################################################

export const doctors=async()=>{
    const apiUrl = `${environment.apiURL}admin/doctor-list`;
    try{
        const response = await fetch(apiUrl, {
            method: 'GET',
            // headers: {
            //     // Authorization: `Bearer ${token}`,
            // },
        });
        if (response.ok) {
            const result = await response.json();
            return result;  
        } else {
            throw new Error('Failed to fetch profile data');
        }          
    } catch (error) {
        console.error('Error fetching profile data:', error);
        return null; 
    }
}



//###################Create Doctor#######################################
export const createDoctor = async (data:any) => {
    const apiurl = `${environment.apiURL}admin/doctor`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }, 
            body:JSON.stringify(data), // Pass the FormData directly here
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
};

//#################Get Single Doctor #################################################
export const getSingleDoctor = async (id: string) => {
    const apiUrl = `${environment.apiURL}admin/get-single-doctor/${id}`;
    try{
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                // Authorization: `Bearer ${token}`,
            },
        });
        if (response.ok) {
            const result = await response.json();
            return result;  
        } else {
            throw new Error('Failed to fetch doctor data');
        }          
    } catch (error) {
        console.error('Error fetching doctor data:', error);
        return null; 
    }
  };
  
//##############################Update Doctor###########################################################

  export const updateDoctor = async (id: string, data: any) => {
    const apiurl = `${environment.apiURL}admin/update-doctor/${id}`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }, 
            body:JSON.stringify(data), // Pass the FormData directly here
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
  };

  //################################Delete Doctor ####################################################//
  export const deleteDoctor = async (id: string) => {
    const apiurl = `${environment.apiURL}admin/delete-doctor/${id}`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }, 
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
  };







  //################## Get Staffs########################################################

export const staffs=async()=>{
    const apiUrl = `${environment.apiURL}admin/staff-list`;
    try{
        const response = await fetch(apiUrl, {
            method: 'GET',
            // headers: {
            //     // Authorization: `Bearer ${token}`,
            // },
        });
        if (response.ok) {
            const result = await response.json();
            return result;  
        } else {
            throw new Error('Failed to fetch profile data');
        }          
    } catch (error) {
        console.error('Error fetching profile data:', error);
        return null; 
    }
}



//###################Create Staff#######################################
export const createStaff = async (data:any) => {
    const apiurl = `${environment.apiURL}admin/staff`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }, 
            body:JSON.stringify(data), // Pass the FormData directly here
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
};

//#################Get Single Staff #################################################
export const getSingleStaff = async (id: string) => {
    const apiUrl = `${environment.apiURL}admin/get-single-staff/${id}`;
    try{
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                // Authorization: `Bearer ${token}`,
            },
        });
        if (response.ok) {
            const result = await response.json();
            return result;  
        } else {
            throw new Error('Failed to fetch doctor data');
        }          
    } catch (error) {
        console.error('Error fetching doctor data:', error);
        return null; 
    }
  };
  
//##############################Update Staff########################################

  export const updatestaff = async (id: string, data: any) => {
    const apiurl = `${environment.apiURL}admin/update-staff/${id}`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }, 
            body:JSON.stringify(data), // Pass the FormData directly here
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during  submission:', error);
        throw error;
    }
  };

  //################################Delete Staff ######################################//
  export const deleteStaff = async (id: string) => {
    const apiurl = `${environment.apiURL}admin/delete-staff/${id}`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }, 
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during delete submission:', error);
        throw error;
    }
  };


  //###################################### Delete Patient###########################################//
  export  const deletePatient= async(id:string)=>{
    const apiurl = `${environment.apiURL}admin/delete-patient/${id}`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }, 
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during delete submission:', error);
        throw error;
    }

  }
  //############################################Get Single Patient#########################################//
  export const editPatient=async(id:string)=>{
    const apiUrl = `${environment.apiURL}admin/get-single-patient/${id}`;
    try{
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                // Authorization: `Bearer ${token}`,
            },
        });
        if (response.ok) {
            const result = await response.json();
            return result;  
        } else {
            throw new Error('Failed to fetch Patient data');
        }          
    } catch (error) {
        console.error('Error fetching Patient data:', error);
        return null; 
    }

  }
  //##############################Update Staff########################################

  export const updatePatient = async (id: string, data: any) => {
    const apiurl = `${environment.apiURL}admin/update-patient/${id}`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }, 
            body:JSON.stringify(data), // Pass the FormData directly here
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during  submission:', error);
        throw error;
    }
  };


//#########################################Download User List#########################################
export const downloadUserList = async (search: string) => {
  const apiurl = `${environment.apiURL}admin/download-user-list?search=${encodeURIComponent(search)}`;

  try {
    const response = await fetch(apiurl, {
      method: 'GET',
      headers: {
        // Usually no need for content-type on GET unless your API requires it
        // 'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      // Try to parse error JSON message from backend
      const errorResult = await response.json().catch(() => null);
      throw new Error(errorResult?.message || 'Failed to download user list');
    }

    // Get the file blob (CSV file)
    const blob = await response.blob();

    // Create a temporary URL to download
    const downloadUrl = window.URL.createObjectURL(blob);

    // Create <a> element, trigger click to download
    const link = document.createElement('a');
    link.href = downloadUrl;

    // You can use a dynamic filename if needed
    link.setAttribute('download', 'patient-list.csv');

    document.body.appendChild(link);
    link.click();

    // Clean up
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);

  } catch (error) {
    console.error('Error during user list download:', error);
    throw error;
  }
};




  //###############################Doctor Apointments###############################################//
  export const doctorAppointments = async ( data: any) => {
    const apiurl = `${environment.apiURL}doctor/doctor-appointment`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }, 
            body:JSON.stringify({id:data}), // Pass the FormData directly here
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during  submission:', error);
        throw error;
    }
  };
  //###############################view Intack form###############################################//
    export const viewIntakeForm = async (id:string) => {
        const apiurl = `${environment.apiURL}admin/get-single-intake-form/${id}`; // Make sure this URL is correct
   
        try {
            // Send the FormData directly as the body
            const response = await fetch(apiurl, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                }, 
            });
    
            if (response.ok) {
                const result = await response.json();
                return result; 
            } else {
                const result = await response.json();
                return result;
            }
        } catch (error) {
            console.error('Error during  submission:', error);
            throw error;
        }
    };

    //############################### Get All Users ################################################
    export const GetUsers = async () => {
        const apiurl = `${environment.apiURL}admin/get-users`; // Make sure this URL is correct
   
        try {
            // Send the FormData directly as the body
            const response = await fetch(apiurl, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                }, 
            });
    
            if (response.ok) {
                const result = await response.json();
                return result; 
            } else {
                const result = await response.json();
                return result;
            }
        } catch (error) {
            console.error('Error during  submission:', error);
            throw error;
        }
    };
//###############################Create Notes#########################################################
export const createNotes = async ( data: any) => {
    const apiurl = `${environment.apiURL}notes/create-notes`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }, 
            body:JSON.stringify({data:data}), // Pass the FormData directly here
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during  submission:', error);
        throw error;
    }
  };

//#########################################Get single Notes##########################################
export const getSingleNotes = async (id: string) => {
    const apiUrl = `${environment.apiURL}notes/get-notes/${id}`; // Fixed double slash
  
    try {
      const response = await fetch(apiUrl, {
        method: 'GET', 
      
      });
  
      const result = await response.json();
  
      if (!response.ok) {
        console.error('Get Appointment:', result.message || result);
        throw new Error(result.message || 'Appointment request failed');
      }
  
      return result;
    } catch (error) {
      console.error('Error during delete submission:', error);
      throw error;
    }
  };



  //#########################################Delete Notes############################################
  export const deleteNote = async (id: string) => {
    const apiUrl = `${environment.apiURL}notes/delete-note/${id}`; // Fixed double slash
  
    try {
      const response = await fetch(apiUrl, {
        method: 'GET', // Use DELETE for a deletion request
        headers: {
          'Content-Type': 'application/json',
        },
      });
  
      const result = await response.json();
  
      if (!response.ok) {
        console.error('Delete failed:', result.message || result);
        throw new Error(result.message || 'Delete request failed');
      }
  
      return result;
    } catch (error) {
      console.error('Error during delete submission:', error);
      throw error;
    }
  };
  
  //############################################Update Notes#########################################
    export const updateNotes = async (id: string, data: any) => {
        const apiurl = `${environment.apiURL}admin/update-note/${id}`; // Make sure this URL is correct
    
        try {
            // Send the FormData directly as the body
            const response = await fetch(apiurl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }, 
                body:JSON.stringify(data), // Pass the FormData directly here
            });
    
            if (response.ok) {
                const result = await response.json();
                return result; 
            } else {
                const result = await response.json();
                return result;
            }
        } catch (error) {
            console.error('Error during  submission:', error);
            throw error;
        }
    };


    //########################## Add Slots######################################################//
    
    export const AddSlots = async ( data: any) => {
        const apiurl = `${environment.apiURL}doctor/add-slotes`; // Make sure this URL is correct
    
        try {
            // Send the FormData directly as the body
            const response = await fetch(apiurl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }, 
                body:JSON.stringify(data), // Pass the FormData directly here
            });
    
            if (response.ok) {
                const result = await response.json();
                return result; 
            } else {
                const result = await response.json();
                return result;
            }
        } catch (error) {
            console.error('Error during  submission:', error);
            throw error;
        }
      };
      //##############################Add Slots Days#########################################
export const SlotsDays = async ( data: any ) => {
    const apiurl = `${environment.apiURL}doctor/add-new-days`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }, 
            body:JSON.stringify(data), // Pass the FormData directly here
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during  submission:', error);
        throw error;
    }
  }
//#####################################All Doctors Slots################################################
export const AllDoctorsSlots = async ( data: any) => {
    const apiurl = `${environment.apiURL}doctor/doctor-slots`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }, 
            body:JSON.stringify(data), // Pass the FormData directly here
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during  submission:', error);
        throw error;
    }
  };





//#####################################All Doctors Slots################################################
export const AllDoctorsSlotsstatedate = async ( data: any) => {
    const apiurl = `${environment.apiURL}doctor/doctor-slots-changestate-changedate`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }, 
            body:JSON.stringify(data), // Pass the FormData directly here
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during  submission:', error);
        throw error;
    }
  };
  // ##################################### Delete  Appointments #######################################


  export const deleteAppointment = async (id: string) => {
    const apiUrl = `${environment.apiURL}appointment/delete-appointment/${id}`; // Fixed double slash
  
    try {
      const response = await fetch(apiUrl, {
        method: 'POST', // Use DELETE for a deletion request
        headers: {
          'Content-Type': 'application/json',
        },
      });
  
      const result = await response.json();
  
      if (!response.ok) {
        console.error('Delete failed:', result.message || result);
        throw new Error(result.message || 'Delete request failed');
      }
  
      return result;
    } catch (error) {
      console.error('Error during delete submission:', error);
      throw error;
    }
  };



  //#######################Payment Success################################//
export const PaymentSuccessEmail=async (data:any)=>{
    const apiurl=`${environment.apiURL}payment/payment-success-email`;
    try{
        const response=await fetch(apiurl,{
            method:'POST',
            headers:{
                'Content-Type':"application/json",

            },
            body: JSON.stringify(data),
        })
        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    }catch (error) {
        console.error('Error during sign-up:', error);
        throw error; 
    }
};

//########################### Appointment Get ############################################


export const GetAppointmentDetails = async (id: string) => {
    const apiUrl = `${environment.apiURL}appointments/appointment/${id}`; // Fixed double slash
  
    try {
      const response = await fetch(apiUrl, {
        method: 'GET', 
      
      });
  
      const result = await response.json();
  
      if (!response.ok) {
        console.error('Get Appointment:', result.message || result);
        throw new Error(result.message || 'Appointment request failed');
      }
  
      return result;
    } catch (error) {
      console.error('Error during delete submission:', error);
      throw error;
    }
  };


  //#######################Appointment reschedule################################//
  export const AppointmentReschedule=async (data:any)=>{
    const apiurl=`${environment.apiURL}appointments/appointment-reschedule`;
    try{
        const response=await fetch(apiurl,{
            method:'POST',
            headers:{
                'Content-Type':"application/json",

            },
            body: JSON.stringify(data),
        })
        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    }catch (error) {
        console.error('Error during sign-up:', error);
        throw error; 
    }
};

//################################ Admin Approve User Appointmnet ###############################

export const Adminapprove = async (id: string) => {
    const apiUrl = `${environment.apiURL}admin/admin-approve/${id}`; // Fixed double slash
  
    try {
      const response = await fetch(apiUrl, {
        method: 'GET', 
      
      });
  
      const result = await response.json();
  
      if (!response.ok) {
        console.error('Get Appointment:', result.message || result);
        throw new Error(result.message || 'Appointment request failed');
      }
  
      return result;
    } catch (error) {
      console.error('Error during delete submission:', error);
      throw error;
    }
  };

//################################# Doctor Get Appointment on hold#################################
export const doctorchangestatus = async (id: string) => {
    const apiUrl = `${environment.apiURL}admin/doctor-onhold/${id}`; // Fixed double slash
  
    try {
      const response = await fetch(apiUrl, {
        method: 'GET', 
      
      });
  
      const result = await response.json();
  
      if (!response.ok) {
        console.error('Get Appointment:', result.message || result);
        throw new Error(result.message || 'Appointment request failed');
      }
  
      return result;
    } catch (error) {
      console.error('Error during delete submission:', error);
      throw error;
    }
  };

  /****************************doctor get user appointmnt detail */
export const DocGetuserAppointmentDetail = async (id:any)=>{
    const apiurl=`${environment.apiURL}doctor/get-appointment/${id}`;
     try{
         const response = await fetch(apiurl)
         if (response.ok) {
             const result = await response.json();
             return result; 
         } else {
             const result = await response.json();
             return result;
         }
     }catch (error) {
         console.error('Error during sign-up:', error);
         throw error; 
     }


}

/************************** issue med card  */

export const IssuMedCard= async (data:any)=>{

 const apiurl=`${environment.apiURL}doctor/create-mmj-card`;
     try{
         const response = await fetch(apiurl,{
             method:'POST',
             headers:{
                 'Content-Type':"application/json",
 
             },
             body: JSON.stringify({medCardData:data}),
         })
         if (response.ok) {
             const result = await response.json();
             return result; 
         } else {
             const result = await response.json();
             return result;
         }
     }catch (error) {
         console.error('Error during sign-up:', error);
         throw error; 
     }

}

export const MmjCard = async (id:any)=>{
 const apiurl=`${environment.apiURL}doctor/get-mmj-card/${id}`;
 try{
     const response = await fetch(apiurl)
     if (response.ok) {
         const result = await response.json();
         return result; 
     } else {
         const result = await response.json();
         return result;
     }
 }catch (error) {
     console.error('Error during sign-up:', error);
     throw error; 
 }
}

//####################################/appointment/:id###########################

export const GetAppointDoctor = async (id: string) => {
    const apiUrl = `${environment.apiURL}appointments/get-doctor/${id}`; // Fixed double slash
  
    try {
      const response = await fetch(apiUrl, {
        method: 'GET', 
      
      });
  
      const result = await response.json();
  
      if (!response.ok) {
        console.error('Get Appointment:', result.message || result);
        throw new Error(result.message || 'Appointment request failed');
      }
  
      return result;
    } catch (error) {
      console.error('Error during delete submission:', error);
      throw error;
    }
  };


//############################################ All Coupon Detail################################
export const AllCouponDetail=async()=>{

const apiUrl=`${environment.apiURL}admin/all-coupon`;
try {
    const response = await fetch(apiUrl, {
      method: 'GET', 
    
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('Get Appointment:', result.message || result);
      throw new Error(result.message || 'Appointment request failed');
    }

    return result;
  } catch (error) {
    console.error('Error during delete submission:', error);
    throw error;
  }

}




  /**********************************get coupon detail */

  export const GetcouponDetail = async (code: string) => {
    const apiUrl = `${environment.apiURL}admin/get-coupon/${code}`; // Fixed double slash
  
    try {
      const response = await fetch(apiUrl);
  
      const result = await response.json();
  
      if (!response.ok) {
       // console.error('Get coupon:', result.message);

      }
  
      return result;
    } catch (error) {
      console.error('Error during getting coupon:', error);
      throw error;
    }
  };

  //############################Create Coupon #################################################//

  export const CreateCoupon=async(data:any)=>{
    const apiurl=`${environment.apiURL}admin/add-coupon`;
    try{
        const response=await fetch(apiurl,{
            method:'POST',
            headers:{
                'Content-Type':"application/json",

            },
            body: JSON.stringify({coupon:data}),
        })
        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    }catch (error) {
        console.error('Error during sign-up:', error);
        throw error; 
    }
  }


export const userCouponDetails = async (id: any) => {
    const apiUrl = `${environment.apiURL}admin/users-coupon-applied/${id}`; // Fixed double slash
  
    try {
      const response = await fetch(apiUrl, {
        method: 'GET', 
      
      });
  
      const result = await response.json();
  
      if (!response.ok) {
        console.error('Get Appointment:', result.message || result);
        throw new Error(result.message || 'Appointment request failed');
      }
  
      return result;
    } catch (error) {
      console.error('Error during delete submission:', error);
      throw error;
    }
  }





//############################### Validation Api ###################################################//

export const createValidation=async (data:any)=>{
    const apiurl=`${environment.apiURL}auth/create-validation`;
    try{
        const response=await fetch(apiurl,{
            method:'POST',
            headers:{
                'Content-Type':"application/json",

            },
            body: JSON.stringify(data),
        })
        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    }catch (error) {
        console.error('Error during sign-up:', error);
        throw error; 
    }
};


//#############################Add Doctor Slot###########################

 export const AddDoctorSlots=async(data:any)=>{
    const apiurl=`${environment.apiURL}doctor/add-slotes`;
    try{
        const response=await fetch(apiurl,{
            method:'POST',
            headers:{
                'Content-Type':"application/json",

            },
             body: JSON.stringify(data),
        })
        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    }catch (error) {
        console.error('Error during sign-up:', error);
        throw error; 
    }
  }
//####################################Get doctor Availability#########################################
export const GetdoctorAvailability = async (id: string) => {
    const apiUrl = `${environment.apiURL}doctor/get-doc-availability/${id}`; // Fixed double slash
  
    try {
      const response = await fetch(apiUrl, {
        method: 'GET', 
      
      });
  
      const result = await response.json();
  
      if (!response.ok) {
        console.error('Get Appointment:', result.message || result);
        throw new Error(result.message || 'Appointment request failed');
      }
  
      return result;
    } catch (error) {
      console.error('Error during delete submission:', error);
      throw error;
    }
  };

  //#####################################Cancel Appointment#########################################
    export const CancelAppointment = async (data: any) => {
        const apiUrl = `${environment.apiURL}appointments/cancel-appointment/`; // Fixed double slash
      
        try {
          const response = await fetch(apiUrl, {
            method: 'POST', 
            headers:{
                'Content-Type':"application/json",

            },
             body: JSON.stringify(data),
          });
      
          const result = await response.json();
      
          if (!response.ok) {
            console.error('Get Appointment:', result.message || result);
            throw new Error(result.message || 'Appointment request failed');
          }
      
          return result;
        } catch (error) {
          console.error('Error during delete submission:', error);
          throw error;
        }
      }

      
      //#####################################updateNote######################################
    export const updateNote = async (data: any) => {
        const apiurl = `${environment.apiURL}notes/update-note`; // Make sure this URL is correct
      
        try {
            // Send the FormData directly as the body
            const response = await fetch(apiurl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }, 
                body:JSON.stringify(data), // Pass the FormData directly here
            });
      
            if (response.ok) {
                const result = await response.json();
                return result; 
            } else {
                const result = await response.json();
                return result;
            }
        } catch (error) {
            console.error('Error during medical info submission:', error);
            throw error;
        }
      }

//#######################################Notification#####################################

//#################################Get Notification#####################################
export const GetNotification=async(id:any)=>{
    const apiUrl=`${environment.apiURL}notification/my-notification/${id}`;
    try {
        const response = await fetch(apiUrl, {
          method: 'GET', 
        
        });
    
        const result = await response.json();
    
        if (!response.ok) {
          console.error('Get Appointment:', result.message || result);
          throw new Error(result.message || 'Appointment request failed');
        }
    
        return result;
      } catch (error) {
        console.error('Error during delete submission:', error);
        throw error;
      }
}

//############################################# Seen NOtification############################
export const SeenNotification =async(id:any)=>{

     const apiUrl=`${environment.apiURL}notification/seen-notification/${id}`;
    try {
        const response = await fetch(apiUrl, {
          method: 'GET', 
        
        });
    
        const result = await response.json();
    
        if (!response.ok) {
          console.error('Get Appointment:', result.message || result);
          throw new Error(result.message || 'Appointment request failed');
        }
    
        return result;
      } catch (error) {
        console.error('Error during delete submission:', error);
        throw error;
      }
}




//#################################Send Notification#####################################
export const SendNotification=async(data:any)=>{
    const apiurl=`${environment.apiURL}notification/send-notification`;
    try{
        const response=await fetch(apiurl,{
            method:'POST',
            headers:{
                'Content-Type':"application/json",

            },
            body: JSON.stringify(data),
        })
        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    }catch (error) {
        console.error('Error during sign-up:', error);
        throw error; 
    }
  }


  //#########################################Get Admin Notification###############################

export const GetAdminNotification=async(id:any)=>{
    const apiUrl=`${environment.apiURL}notification/get-admin-notification/${id}`;
    try {
        const response = await fetch(apiUrl, {
          method: 'GET', 
        
        });
    
        const result = await response.json();
    
        if (!response.ok) {
          console.error('Get Appointment:', result.message || result);
          throw new Error(result.message || 'Appointment request failed');
        }
    
        return result;
      } catch (error) {
        console.error('Error during delete submission:', error);
        throw error;
      }
}



//##############################User Payment History #####################################//
export const PaymentHistory=async(data:any)=>{
    const apiUrl=`${environment.apiURL}users/get-payment-history`;
    try{
        const response=await fetch(apiUrl,{
            method:'POST',
            headers:{
                'Content-Type':"application/json",

            },
            body: JSON.stringify(data),
        })
        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    }catch (error) {
        console.error('Error during sign-up:', error);
        throw error; 
    }
}
//#################################### Update Appointment #####################################
  export const UpdateAppointment=async(data:any)=>{
      const apiUrl = `${environment.apiURL}appointments/update-appointment`; 
        try{
        const response=await fetch(apiUrl,{
            method:'POST',
            headers:{
                'Content-Type':"application/json",

            },
            body: JSON.stringify(data),
        })
        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    }catch (error) {
        console.error('Error during sign-up:', error);
        throw error; 
    }
  }  
  //################################All staffs Data############################################################
  export const staffData=async()=>{
          const apiUrl = `${environment.apiURL}staff/get-all-staff`; 
        try{
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                // Authorization: `Bearer ${token}`,
            },
        });
        if (response.ok) {
            const result = await response.json();
            return result;  
        } else {
            throw new Error('Failed to fetch Patient data');
        }          
    } catch (error) {
        console.error('Error fetching Patient data:', error);
        return null; 
    }  

  }
  //########################## Get all tasks ############################################//
  export const taskData=async()=>{
    const apiurl=`${environment.apiURL}notes/get-all-task`;
      try{
        const response = await fetch(apiurl, {
            method: 'GET',
            headers: {
                // Authorization: `Bearer ${token}`,
            },
        });
        if (response.ok) {
            const result = await response.json();
            return result;  
        } else {
            throw new Error('Failed to fetch Patient data');
        }          
    } catch (error) {
        console.error('Error fetching Patient data:', error);
        return null; 
    }  
  }
//############################delete all tasks###################################################
export const deteteAllNotes=async(id:any)=>{
    const apiUrl=`${environment.apiURL}notes/delete-allnotes/${id}`;
    try {
        const response = await fetch(apiUrl, {
          method: 'GET', 
        
        });
    
        const result = await response.json();
    
        if (!response.ok) {
          console.error('Get Appointment:', result.message || result);
          throw new Error(result.message || 'Appointment request failed');
        }
    
        return result;
      } catch (error) {
        console.error('Error during delete submission:', error);
        throw error;
      }
    }

//################################# Med Card Details #########################################//

export const MedCardData= async()=>{
    const apiurl=`${environment.apiURL}medcards/all-medcardDetails`;
    try {
        const response = await fetch(apiurl, {
          method: 'GET', 
        
        });
    
        const result = await response.json();
    
        if (!response.ok) {
          console.error('Get Appointment:', result.message || result);
          throw new Error(result.message || 'Appointment request failed');
        }
    
        return result;
      } catch (error) {
        console.error('Error during delete submission:', error);
        throw error;
      }
}
//##################################### Update Med Card Detail #######################################//

export const  updateMedCard=async(data:any)=>{

const apiUrl = `${environment.apiURL}medcards/update-medcard`; 
        try{
        const response=await fetch(apiUrl,{
            method:'POST',
            headers:{
                'Content-Type':"application/json",

            },
            body: JSON.stringify(data),
        })
        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    }catch (error) {
        console.error('Error during sign-up:', error);
        throw error; 
    }


}


//###################################### Create Med Card #######################################
export const createMedCard=async(data:any)=>{
const apiUrl = `${environment.apiURL}medcards/create-medcard`; 
try{
        const response=await fetch(apiUrl,{
            method:'POST',
            headers:{
                'Content-Type':"application/json",

            },
            body: JSON.stringify(data),
        })
        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    }catch (error) {
        console.error('Error during sign-up:', error);
        throw error; 
    }

}


//############################# Task Is complete Or Not ##########################################


export const taskIsComplete=async(data:any)=>{
const apiUrl = `${environment.apiURL}notes/complete-task`; 
try{
        const response=await fetch(apiUrl,{
            method:'POST',
            headers:{
                'Content-Type':"application/json",

            },
            body: JSON.stringify(data),
        })
        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    }catch (error) {
        console.error('Error during sign-up:', error);
        throw error; 
    }

}





// ##################################Update  Profile Data And Password########################################
export const updateProfile = async (data: any, email: any) => {
  const apiUrl = `${environment.apiURL}auth/update-profile`;

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        data: data,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('Update Profile:', result.message || result);
      throw new Error(result.message || 'Profile update failed');
    }

    return result;
  } catch (error) {
    console.error('Error during profile update:', error);
    throw error;
  }
};


export const updatePassword = async (userId: any, newPassword: any) => {
  const apiUrl = `${environment.apiURL}auth/update-password`;

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: userId,
        new_password: newPassword,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Update Password:", result.message || result);
      throw new Error(result.message || "Password update failed");
    }

    return result;
  } catch (error) {
    console.error("Error during password update:", error);
    throw error;
  }
};

export const fetchUserProfile = async (userId: any) => {
  const apiUrl = `${environment.apiURL}auth/get-user/${userId}`;

  try {
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Fetch User Profile:", result.message || result);
      throw new Error(result.message || "Failed to fetch user profile");
    }

    return result;
  } catch (error) {
    console.error("Error during fetching user profile:", error);
    throw error;
  }
};






export const fetchUserNotes = async (appointmentId: string) => {
  const apiUrl = `${environment.apiURL}usernotes/${appointmentId}`; // include appointmentId in URL

  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('Fetch Notes Error:', result.message || result);
      throw new Error(result.message || 'Failed to fetch notes');
    }

    return result;
  } catch (error) {
    console.error('Error fetching notes:', error);
    throw error;
  }
};


export const saveUserNote = async (appointmentId: string, text: string) => {
  try {
    const response = await fetch(`${environment.apiURL}usernotes/create-notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId, text }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Error saving note:", result.error || result);
      throw new Error(result.error || "Failed to save note");
    }

    return result;
  } catch (err) {
    console.error("Error:", err);
    throw err;
  }
};
const formatToUS = (dateStr: string) => {
  if (!dateStr) return '';
  const [day, month, year] = dateStr.split('-');
  return `${month}-${day}-${year}`;
};
//********************************** Find Doctor Form User ***************************/
export const FindDoctor =async(appointmentId:any)=>{
     const apiUrl = `${environment.apiURL}admin/doctor-list-for-admin/${appointmentId}`; 
    
         try {
    const response = await fetch(apiUrl, {
      method: 'GET',
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('Fetch Notes Error:', result.message || result);
      throw new Error(result.message || 'Failed to fetch notes');
    }

    return result;
  } catch (error) {
    console.error('Error fetching notes:', error);
    throw error;
  }
     };



//#################################### Send Email To Patient For Additional Document ##########################
export const SendEmailToPatient = async (data:any) => {
  const apiurl = `${environment.apiURL}appointments/send-document-email`;

  try {
    const response = await fetch(apiurl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    body: JSON.stringify(data)
 // <-- stringify
    });

    const result = await response.json();
    return result;

  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};
//################# Addition of Document By User ##########################
export const uploadAddtionalDocument = async (data:any) => {
    const apiurl = `${environment.apiURL}appointments/upload-documents`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            body:data, // Pass the FormData directly here
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
};



export const getAnotherDoctors = async (data: {
  date: any;
  time: any;
  state: any;
  doctorId: any;
}) => {
  // build query string properly
  const query = new URLSearchParams({
    date: data?.date,
    time: data?.time,
    state: data?.state,
    doctorId: data?.doctorId
  }).toString();

  const apiurl = `${environment.apiURL}admin/find-another-doctor?${query}`;

  try {
    const response = await fetch(apiurl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Fetch Another Doctors Error:", result.message || result);
      throw new Error(result.message || "Failed to fetch doctors");
    }

    return result;
  } catch (error) {
    console.error("Error fetching another doctors:", error);
    throw error;
  }
};


//change-doctor-to-another
export const changeDoctorToAnother = async (data:any) => {
    const apiurl = `${environment.apiURL}admin/change-doctor-to-another`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
        'Content-Type': 'application/json', // IMPORTANT
      },
            body: JSON.stringify(data), 
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
};
export const getAllStates =async (data:any) =>{
    const apiurl = `${environment.apiURL}admin/all-states`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
        'Content-Type': 'application/json', // IMPORTANT
      },
            body: JSON.stringify(data), 
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
}


//#################### Change State #####################################
export const changeState =async (data:any) =>{
     const apiurl = `${environment.apiURL}admin/change-state`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
           'Content-Type': 'application/json', 
      },
            body: JSON.stringify(data), 
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
}



// ######################## Send Email ##################################################### //


export const SendEmail =async (data:any) =>{
     const apiurl = `${environment.apiURL}admin/send-email`; // Make sure this URL is correct

    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {
            method: 'POST',
            headers: {
           'Content-Type': 'application/json', 
      },
            body: JSON.stringify(data), 
        });

        if (response.ok) {
            const result = await response.json();
            return result; 
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
}


//Change state for doctor 
export const changeDoctorState =async (data:any) =>{
        const apiurl = `${environment.apiURL}doctor/doctor-slots-changestate`; // Make sure this URL is correct
    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {

            method: 'POST',
            headers: {
           'Content-Type': 'application/json', 
      },
            body: JSON.stringify(data), 
        });
        
        if (response.ok) {
            const result = await response.json();
            return result; 
        }


            else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
}

//Change Lead Status 
export const changeLeadStatus= async(data:any) =>{
   
     const apiurl = `${environment.apiURL}users/change-lead-status`;
    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {

            method: 'POST',
            headers: {
           'Content-Type': 'application/json', 
      },
            body: JSON.stringify(data), 
        });
        
        if (response.ok) {
            const result = await response.json();
            return result; 
        }


            else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
}


//check slots 

export const addStateDate = async(data:any) =>{
      const apiurl = `${environment.apiURL}doctor/find-booked-slots`;
    try {
        // Send the FormData directly as the body
        const response = await fetch(apiurl, {

            method: 'POST',
            headers: {
           'Content-Type': 'application/json', 
      },
            body: JSON.stringify(data), 
        });
        
        if (response.ok) {
            const result = await response.json();
            return result; 
        }


            else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.error('Error during medical info submission:', error);
        throw error;
    }
}

