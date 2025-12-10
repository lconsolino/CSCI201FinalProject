import { Button, Image, Text, Stack, Center, PasswordInput, TextInput, } from "@mantine/core";
import uscLogo from "../../assets/USCLogo.svg"
import { useCanGoBack, useNavigate, type UseNavigateResult} from "@tanstack/react-router";
import { useState } from "react";
import { login, signUp, loginWithSSO } from "../../api/login-service";
import SSO from "./SSO";

const SignUpFields:React.FC<{goBackFromSignUp: () => void, navigate: UseNavigateResult<string>}> = ({goBackFromSignUp, navigate}) =>{
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const submitFields = async () => {
        console.log(email, password, confirmPassword);
        if (password !== confirmPassword) {
            alert("Passwords Do Not Match");
            return;
        }
        try {
            const response = await signUp(email, password);
            console.log(response);

            if (response.login_success) {
                localStorage.setItem("user_id", response.user_id!.toString());
                localStorage.setItem("isLoggedIn", "true");
                navigate({ to: "/map" });
            } else {
                alert("Could not create account");
            }
        } catch (err) {
            console.error(err);
            alert("Server error — could not sign up");
        }
    }

    return (
        <>
            <TextInput placeholder="USC Email" pattern="^[a-zA-Z0-9._%+-]+@usc\.edu$" onChange={(event) => setEmail(event.target.value)}/>
            <PasswordInput placeholder="Password" onChange={(event) => setPassword(event.target.value)}/>
            <PasswordInput placeholder="Confirm Password" onChange={(event) => setConfirmPassword(event.target.value)}/>
            <Button bg="#990000" onClick={submitFields}>Submit</Button>
            <Button bg="#990000" onClick={goBackFromSignUp}>Go Back</Button>
        </>
    );

}

const SignInFields:React.FC<{goBackFromSignIn: () => void, navigate: UseNavigateResult<string>}> = ({goBackFromSignIn, navigate}) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const submitFields = async () => {
        try {
            const response = await login(email, password);
            console.log(response);

            if (response.login_success) {
                localStorage.setItem("user_id", response.user_id!.toString());
                localStorage.setItem("isLoggedIn", "true");
                navigate({ to: "/map" });
            } else {
                alert("Incorrect email or password");
            }
        } catch (err) {
            console.error(err);
            alert("Server error — could not sign in");
        }
    }

    const takeToSSO = async () => {
        // make sso request
        navigate({ to: "/sso" });
        // get user id from an sso servlet?
        const email = "placeholder";
        try {
            const response = await loginWithSSO(email);
            console.log(response);
            if (response.login_success) {
                localStorage.setItem("user_id", response.user_id!.toString());
                localStorage.setItem("isLoggedIn", "true");
                navigate({ to: "/map" });
            } else {
                alert("Incorrect email or password");
            }
        } catch (err) {
            console.error(err);
            alert("Server error — could not sign in");
        }
    }

    return (
        <>
            <TextInput placeholder="USC Email" onChange={(event) => setEmail(event.target.value)}/>
            <PasswordInput placeholder="Password" onChange={(event) => setPassword(event.target.value)}/>
            <Button bg="#990000" onClick={() => submitFields()}>Submit</Button>
            <Button bg="#990000" onClick={() => takeToSSO()}>Sign In With SSO</Button>
            <Button bg="#990000" onClick={goBackFromSignIn}>Go Back</Button>
        </>
    );
}

const Login = () => {
    const navigate = useNavigate();
    const [useSignIn, setUseSignIn] = useState(false);
    const [useSignUp, setUseSignUp] = useState(false);

    const takeToMapGuest = () => {
        localStorage.setItem("isLoggedIn", "false");
        navigate({to: "/map"});
    }

    return (
        <>
            <Center>
                <Stack>
                    <Image mt="60%" src={uscLogo} alt="USC Logo"/>
                    <Text mt="-40" w="100%" ta="center" fw="bold" size="xl">Study Spots</Text>
                    {
                        useSignIn &&
                        <SignInFields goBackFromSignIn={() => setUseSignIn(false)} navigate={navigate}></SignInFields>
                    }
                    {
                        useSignUp &&
                        <SignUpFields goBackFromSignUp={() => setUseSignUp(false)} navigate={navigate}></SignUpFields>
                    }
                    {!(useSignIn || useSignUp) &&                    
                        <Stack>
                            <Button bg="#990000" onClick={() => setUseSignIn(true)}>Sign In</Button>
                            <Button bg="#990000" onClick={() => setUseSignUp(true)}>Sign Up</Button>
                            <Button bg="#717171" onClick={takeToMapGuest}>Continue as Guest</Button>
                        </Stack>
                    }
                </Stack>
            </Center>
        </>
    );
}

// ᕕ( ᐛ )ᕗ 
// (⸝⸝• - •⸝⸝)
// kira & kevin wuz here
// c++ better
export default Login;