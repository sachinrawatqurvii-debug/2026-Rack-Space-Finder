import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios"


const CoordsContext = createContext();

const CoordsContextProvider = ({ children }) => {
    const [coordsData, setCoordsData] = useState([]);
    const [loading, setLoading] = useState(false);
    const fetchCoordsDataFromGoogleSheet = async () => {
        setLoading(true)
        try {
            const sheetId = "1SIP3Glxo5vkL0Jvx9ulj0p6xZoOh0ruzRtIqzldmb8E";
            const apiKey = "AIzaSyAGjWAyG29vKBgiYVSXCn08cu5ym6FwiQs";
            const range = "Coords data!A1:C";
            const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}?key=${apiKey}`;
            const response = await axios.get(url);
            const coords = {};
            for (let i = 0; i < response.data.values.length; i++) {
                const [coord, style1, style2] = response.data.values[i];
                coords[coord] = { style1, style2 }
            }
            setCoordsData(coords);
            console.log(coords)

        } catch (error) {
            console.log("Failed to fetch pattern and mrp data from google sheet error :: ", error);

        }
        finally {

            setLoading(false);
        }
    }

    useEffect(() => {
        fetchCoordsDataFromGoogleSheet();
    }, [])
    return <CoordsContext.Provider value={{ loading, coordsData }}> {children} </CoordsContext.Provider>
}

const useGlobalContext = () => {
    return useContext(CoordsContext);
}

export { useGlobalContext, CoordsContextProvider }