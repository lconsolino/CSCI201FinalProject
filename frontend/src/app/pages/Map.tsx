import { Stack, Group, Text, Center } from "@mantine/core";
import { useEffect } from "react";
import type { User } from "../../types/User";
// import { GoogleMap, LoadScript } from "@react-google-maps/api";
import { APIProvider, Map } from "@vis.gl/react-google-maps";

const Mapp = () => {

    useEffect(() => {
        // make call to backend given userid
        const userID = localStorage.getItem("userid");
        // const user: User | null = 
    })

    return (
        <>
        <Stack gap="xl">
            <Group>
                <Stack gap="sm">
                    <Text ml="md" mt="md">Username</Text>
                    <Text ml="md">X study spots rated</Text>
                </Stack>
            </Group>
            <APIProvider apiKey="AIzaSyCL_6epWdJCId8ZiO3t4Oz9EssJLKqBInc">
                <div style={{height:"500px", width:"100%", margin: "15px", borderRadius: "15px", overflow: "hidden"}}>
                <Map
                    defaultZoom={16}
                    defaultCenter={{lat: 34.022, lng: -118.286}}
                />
                </div>        
            </APIProvider>
        </Stack>
        </>
    )
}

export default Mapp;