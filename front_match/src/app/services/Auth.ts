import { Router } from '@angular/router';
import Api from "./Api";
export async function login(user:any){
    const response = await Api.post('user/login',user)
    .then(res=>{
        if(res.data){
            localStorage.setItem("user",JSON.stringify(res.data[0]));
            setEmployeeCurrent(res.data[0].id);
            window.location.pathname='/profile';
        }
            
    })
    .catch(err=>console.log("error",err));
    
}

export function isAuth(){
    const user = localStorage.getItem("user");
    if(user)
        return true;
    return false;
}

export function getUserCurrent(){
    if(isAuth()){
        return JSON.parse(localStorage.getItem("user")||'{}');
    }
    return null;

}

export async function setEmployeeCurrent(id:number){
    const response = await Api.get('employee/'+id)
    .then(res=>{
        if(res.data){
            localStorage.setItem("Employee",JSON.stringify(res.data[0]));
        }   
    })
    .catch(err=>console.log("error",err));
}

export function getEmployeeCurrent(){
    if(isAuth()){
        return JSON.parse(localStorage.getItem("Employee")||'{}');
    }
    return null;
}

export function Deconnexion(){
    //window.location.pathname='/';

}