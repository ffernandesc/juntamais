import UpdateUserProfileForm from "../components/UpdateUserProfileForm"
import Navbar from "../components/Navbar";


function UpdateUserProfilePage(){
    return( 
        <>
            <Navbar/>
            <UpdateUserProfileForm route="http://127.0.0.1:8000/accounts/updateuserprofile/"/>
        </>

    );
}

export default UpdateUserProfilePage