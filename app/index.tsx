import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Button, Text, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
export default function Index() {
    const [name, setName] = useState("");
    const [kelas, setKelas] = useState("");
    const [jurusan, setJurusan] = useState("");
    const storeData = async() => {
        await AsyncStorage.setItem('name', name);
        await AsyncStorage.setItem('kelas', kelas);
        await AsyncStorage.setItem('jurusan', jurusan);
    }
    const getData = async() => {
        const value = await AsyncStorage.getItem('name' ,);
        if (value !== null) {
            setName(value);
        }
        const kelas = await AsyncStorage.getItem('kelas' ,);
        if (kelas !== null) {
            setKelas(kelas);
        }
        const jurusan = await AsyncStorage.getItem('jurusan' ,);
        if (jurusan !== null) {
            setJurusan(jurusan);
        }
    };

    // useEffect(() => {
    //     getData();
    // }, []);

    return (
        <SafeAreaView style={{backgroundColor: "white" , flex: 1, padding: 16}}>
            <Text style={{marginBottom: 10 , fontSize: 16 , textAlign: "center" , color: "blue" }}>Nama: {name} </Text>
            <Text style={{marginBottom: 10 , fontSize: 16 , textAlign: "center" , color: "blue"  }}>Kelas: {kelas} </Text>
            <Text style={{marginBottom: 10 , fontSize: 16 , textAlign: "center" , color: "blue"}}>Jurusan: {jurusan} </Text>

        <TextInput style={{marginBottom: 10}} placeholder="Masukan Nama" onChangeText={setName} />
        <TextInput style={{marginBottom: 10}} placeholder="Masukan Kelas" onChangeText={setKelas} />
        <TextInput style={{marginBottom: 10}} placeholder="Masukan Jurusan" onChangeText={setJurusan} />
            <Button title="Simpan" onPress={storeData} />
            <Button title="Ambil Data" onPress={getData} />
        </SafeAreaView>
    )
}   