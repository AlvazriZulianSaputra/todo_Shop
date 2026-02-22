import { useEffect, useState } from "react";
import { Alert, FlatList, View,Image } from "react-native";
import { Appbar, Button, Card, Dialog, Portal, Text, TextInput } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import * as SQLite from "expo-sqlite";
import * as ImagePicker from "expo-image-picker";

type Book = {
    id: number;
    title: string;
    author: string;
    year: number;
    category: string;
    description: string;
    image: string;
};

const db = SQLite.openDatabaseSync("books.db", {
    useNewConnection: true,
});

export default function BookPage() {
    const [formData, setFormData] = useState({
        title: "",
        author: "",
        year: "",
        category: "",
        description: "",
        image: "",
    });

    const [editId, setEditId] = useState<number | null>(null);
    const [visible, setVisible] = useState(false);
    const [books, setBooks] = useState<Book[]>([]);


    async function PickImage() {
        try{
            const result = await ImagePicker.
            launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsEditing: true,
                aspect: [3, 4],
                quality: 0.8,
            });

            if (!result.canceled) {
                setFormData({
                    ...formData,
                    image: result.assets[0].uri,
                });
            }
        }catch (error){
            Alert.alert("Gagal Memilih Gambar")

        }
        
    }

    async function initDatabase() {
        try {
            await db.execAsync(`
                CREATE TABLE IF NOT EXISTS books (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL,
                    author TEXT NOT NULL,
                    category TEXT NOT NULL,
                    year INTEGER NOT NULL,
                    description TEXT NOT NULL,
                    image TEXT NOT NULL
                )
            `);
        } catch (error) {
            console.error("failed to create table books", error);
        }
    }

    async function getBooks() {
        try {
            const result = await db.getAllAsync<Book>(
                "SELECT * FROM books ORDER BY id DESC"
            );
            setBooks(result);
        } catch (error) {
            console.error("Error fetching books:", error);
        }
    }

    async function loadBooks() {
        try {
            const result = await db.getAllAsync(
                `SELECT * FROM books ORDER BY id DESC`
            );
            setBooks(result as Book[]);
        }catch (error) {
            Alert.alert("Gagal memuat data buku");
        }
    }
    
    useEffect(() => {
        initDatabase();
        loadBooks();
    }, []);

async function AddBook() {
    try {
        if (
            !formData.title ||
            !formData.author ||
            !formData.category ||
            !formData.year ||
            !formData.description ||
            !formData.image
        ) {
            Alert.alert("Error", "Semua field wajib diisi");
            return;
        }

        const year = Number(formData.year);
        if (isNaN(year)) {
            Alert.alert("Error", "Tahun harus angka");
            return;
        }

        if (editId !== null) {
            await db.runAsync(
                `UPDATE books 
                 SET title = ?, author = ?, category = ?, year = ?, description = ?, image = ?
                 WHERE id = ?`,
                [
                    formData.title,
                    formData.author,
                    formData.category,
                    year,
                    formData.description,
                    formData.image,
                    editId,
                ]
            );

            const updatedBooks = books.map((book) =>
                book.id === editId
                    ? {
                          ...book,
                          title: formData.title,
                          author: formData.author,
                          year,
                          category: formData.category,
                          description: formData.description,
                          image: formData.image,
                      }
                    : book
            );

            setBooks(updatedBooks);
        } else {
            await db.runAsync(
                `INSERT INTO books 
                 (title, author, category, year, description, image) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    formData.title,
                    formData.author,
                    formData.category,
                    year,
                    formData.description,
                    formData.image,
                ]
            );

            const newBook: Book = {
                id: Date.now(),
                title: formData.title,
                author: formData.author,
                year,
                category: formData.category,
                description: formData.description,
                image: formData.image,
            };

            setBooks((prev) => [newBook, ...prev]);
        }

        setFormData({
            title: "",
            author: "",
            year: "",
            category: "",
            description: "",
            image: "",
        });

        setEditId(null);
        setVisible(false);
        loadBooks();
    } catch (error) {
        Alert.alert("Gagal menyimpan buku");
    }
}


    async function deleteBook(id: number) {
        try {
            await db.runAsync("DELETE FROM books WHERE id = ?", [id]);
            const updatedBooks = books.filter((book) => book.id !== id);
            setBooks(updatedBooks);
        } catch (error) {
            console.error("Error deleting book:", error);
        }
    }

    async function handleEdit(book: Book) {
        setFormData({
            title: book.title,
            author: book.author,
            year: book.year.toString(),
            category: book.category,
            description: book.description,
            image: book.image,
        });

        setVisible(true);
        setEditId(book.id);
    }

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <Appbar.Header>
                <Appbar.BackAction onPress={() => {}} />
                <Appbar.Content title="Books" />
                <Appbar.Action icon="plus" onPress={() => setVisible(true)} />
            </Appbar.Header>

            <View style={{ padding: 8 }}>
                <FlatList
                    data={books}
                    keyExtractor={(item) => item.id.toString()}
                    numColumns={2}
                    columnWrapperStyle={{
                        justifyContent: "space-between",
                        marginBottom: 12,
                    }}
                    renderItem={({ item }) => (
                        <Card style={{ width: "48%" }}>
                            <Card.Cover source={{ uri: item.image }} />

                            <View style={{ marginTop: 8, marginBottom: 4, paddingHorizontal: 4 }}>
                                <Text style={{ fontSize: 16, fontWeight: "bold" }}>
                                    {item.title}
                                </Text>

                                <Text style={{ fontSize: 12, color: "#666", marginBottom: 4 }}>
                                    {item.author} - {item.year} - {item.category}
                                </Text>

                                <Text style={{ fontSize: 12, color: "#666" }}>
                                    {item.description}
                                </Text>
                            </View>

                            <View style={{ gap: 8, marginTop: 10, flexDirection: "row" }}>
                                <Button
                                    mode="contained"
                                    onPress={() => {
                                        handleEdit(item);
                                    }}
                                    buttonColor="blue"
                                    style={{ flex: 1 }}
                                >
                                    Edit
                                </Button>
                            </View>

                            <View style={{ gap: 8, marginTop: 10, flexDirection: "row" }}>
                                <Button
                                    mode="contained"
                                    onPress={() => {
                                         deleteBook(item.id);
                                    }}
                                    buttonColor="red"
                                    style={{ flex: 1 }}
                                >
                                    Delete
                                </Button>
                            </View>
                        </Card>
                    )}
                />
            </View>

            <Portal>
                <Dialog visible={visible} onDismiss={() => setVisible(false)}>
                    <Dialog.Title>Tambah Buku</Dialog.Title>
                    <Dialog.Content>
                        <View style={{ marginBottom: 12 }}>
                            <View style={{ alignItems: "center" }}>
                            {formData.image ?(
                                <View style={{
                                    width: 120,
                                    height: 160,
                                    backgroundColor:"#f0f0f0",
                                    borderRadius: 8,
                                    overflow: "hidden",
                                    marginBottom: 8,
                                }}>
                                    <Image source={{ uri: formData.image }}
                                    style={{ width: "100%", height: "100%" }}
                                    resizeMode="cover" 
                                    />

                                </View>
                            ):(
                                <View style={{
                                    width: 120,
                                    height: 160,
                                    backgroundColor:"#f0f0f0",
                                    borderRadius: 8,
                                    overflow: "hidden",
                                    marginBottom: 8,
                                    justifyContent: "center",
                                    alignItems: "center",
                                }}
                                >
                                    <Text style={{ textAlign: "center"}}
                                    >Tidak Ada Gambar</Text>
                                    </View>
                            )}
                           
                            </View>
                           <Button mode="outlined" onPress={PickImage}>
                            Pilih Gambar
                            </Button>

                            <TextInput
                                label="Judul"
                                value={formData.title}
                                onChangeText={(text) =>
                                    setFormData({ ...formData, title: text })
                                }
                                mode="outlined"
                                style={{ marginBottom: 12 }}
                            />

                            <TextInput
                                label="Penulis"
                                value={formData.author}
                                onChangeText={(text) =>
                                    setFormData({ ...formData, author: text })
                                }
                                mode="outlined"
                                style={{ marginBottom: 12 }}
                            />

                            <TextInput
                                label="Category"
                                value={formData.category}
                                onChangeText={(text) =>
                                    setFormData({ ...formData, category: text })
                                }
                                mode="outlined"
                                style={{ marginBottom: 12 }}
                            />

                            <TextInput
                                label="Tahun"
                                value={formData.year}
                                keyboardType="number-pad"
                                onChangeText={(text) =>
                                    setFormData({ ...formData, year: text })
                                }
                                mode="outlined"
                                style={{ marginBottom: 12 }}
                            />

                            <TextInput
                                label="Deskripsi"
                                value={formData.description}
                                onChangeText={(text) =>
                                    setFormData({ ...formData, description: text })
                                }
                                mode="outlined"
                                multiline
                                numberOfLines={3}
                                style={{ marginBottom: 12 }}
                            />
                        </View>
                    </Dialog.Content>
                    <Dialog.Actions>
                        <Button onPress={() => setVisible(false)}>Cancel</Button>
                        <Button 
                        onPress={() => {
                            setVisible(false);
                            AddBook();
                        }}>Save</Button>
                    </Dialog.Actions>
                </Dialog>
            </Portal>
        </SafeAreaView>
    );
}
