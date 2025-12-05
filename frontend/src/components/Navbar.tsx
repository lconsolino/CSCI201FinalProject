import type { User } from "../types/User";
import { Group, Stack, Button, Text } from "@mantine/core"
import { useNavigate } from "@tanstack/react-router";

const Navbar:React.FC<{user: User | null}> = ({ user }) => {
    const navigate = useNavigate();

    const logout = () => {
        localStorage.removeItem("user_id");
        localStorage.setItem("isLoggedIn", "false")
        navigate({ to: "/login" });
    }
    
    return (
        <Group display="flex" justify="space-between">
            { 
                user ?               
                <Stack gap="sm" m="lg">
                    <Text fw="bold" size="xl" >{user.user_name}</Text>
                    <Text mt="-1rem" size="sm" c="gray">{user.reviews_created} study spots rated!</Text>
                </Stack> :
                <Stack gap="sm" m="lg">
                    <Text fw="bold" size="xl" >Continuing As Guest</Text>
                    <Text mt="-1rem" size="sm" c="gray"></Text>
                </Stack>
            }
            <Button bg="#990000" m="1rem" onClick={logout}>Log Out</Button>
        </Group>
    )
}

export default Navbar;