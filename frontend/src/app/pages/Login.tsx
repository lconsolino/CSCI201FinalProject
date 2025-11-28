import { Button, Image, Text, Stack, Center } from "@mantine/core";
import uscLogo from "../../assets/USCLogo.svg"
import { useNavigate} from "@tanstack/react-router";

const Login = () => {
    const navigate = useNavigate();

    const takeToSSO = () => {
        console.log("sso");
        localStorage.setItem("isLoggedIn",  "true");
    }

    const takeToMapGuest = () => {
        console.log("redirect to map");
        localStorage.setItem("isLoggedIn", "false");
        navigate({to: "/map"})
    }

    return (
        <>
            <Center>
                <Stack>
                    <Image mt="60%" src={uscLogo} alt="USC Logo"/>
                    <Text mt="-40" w="100%" ta="center" fw="bold" size="xl">Study Spots</Text>
                    
                    <Button mt="15%" bg="#990000" onClick={takeToSSO}>Login</Button>
                    <Button bg="#717171" onClick={takeToMapGuest}>Continue as Guest</Button>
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