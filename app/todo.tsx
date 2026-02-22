import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { View, ScrollView } from "react-native";
import { Appbar, Button, Checkbox, List, Surface, Text, TextInput } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

type Todo = {
  id: string;
  title: string;
  jurusan?: string;
  description?: string;
  completed: boolean;
};

export default function Todo() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [input, setInput] = useState("");
    const [input2, setInput2] = useState("");
    const [input3, setInput3] = useState("");
    const [loading, setLoading] = useState(false);

    async function loadTodos() {
        setLoading(true);
        const storedTodos = await AsyncStorage.getItem('todos');
        if (storedTodos) {
            setTodos(JSON.parse(storedTodos));
        }
        setLoading(false);
    }

    useEffect(() => {
        loadTodos();
    }, []);

    async function addTodo() {
        const newTodo: Todo = {
            id: Date.now().toString(),
            title: input,
            completed: false,
        };
        setTodos(prevTodos => [...prevTodos, newTodo]);
        setInput("");

        await AsyncStorage.setItem('todos', JSON.stringify(todos));
    }

       async function addClass() {
        const newTodo: Todo = {
            id: Date.now().toString(),
            title: input2,
            completed: false,
        };
        setTodos(prevTodos => [...prevTodos, newTodo]);
        setInput2("");
        await AsyncStorage.setItem('todos', JSON.stringify(todos));
    }


          async function addJurusan() {
        const newTodo: Todo = {
            id: Date.now().toString(),
            title: input3,
            completed: false,
        };
        setTodos(prevTodos => [...prevTodos, newTodo]);
        setInput3("");
        await AsyncStorage.setItem('todos', JSON.stringify(todos));
    }
    
    async function toggleTodo(id: string) {
        const updatedTodos = todos.map((todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        ));
        setTodos(updatedTodos);
        await AsyncStorage.setItem('todos', JSON.stringify(updatedTodos));
    }

    function deleteTodo(id: string) {
        setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));
        AsyncStorage.setItem('todos', JSON.stringify(todos));
    }
    

    async function submit() {
    if (!input || !input2 || !input3) return;

    const newTodo: Todo = {
        id: Date.now().toString(),
        title: input,
        description: input2,
        jurusan: input3,
        completed: false,
    };

    const updatedTodos = [...todos, newTodo];
    setTodos(updatedTodos);

    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));

    setInput("");
    setInput2("");
    setInput3("");
}


    return (
      <SafeAreaView style={{ flex: 1 , backgroundColor: "white" }}>
        <Appbar.Header>
          <Appbar.Content title="Todo" />
        </Appbar.Header>

        <View style={{ padding: 16 }}>
          <Surface style={{ padding: 16, elevation: 2 , borderRadius: 8 }}>

            <TextInput
              value={input}
              label={"Add New Todo"}
              onChangeText={setInput}
              mode="outlined"
            />

               <TextInput
              value={input2}
              label={"Add New Class"}
              onChangeText={setInput2}
              mode="outlined"
            />

               <TextInput
              value={input3}
              label={"Add New Jurusan"}
              onChangeText={setInput3}
              mode="outlined"
            />
          </Surface>
          <Button mode="elevated" style={{ marginTop: 16 }} onPress={submit}>
            Submit
            </Button>
        </View>
        
        

        <ScrollView style={{ marginHorizontal: 16 }}>

            {todos.map((todo) => (  
          <Surface style={{ marginBottom: 8, padding: 16, borderRadius: 8, elevation: 1 }}>
            <List.Item
              title={todo.title}
              description={
                <>
                  <Text>Class: {todo.description}</Text>
                  <Text> Jurusan: {todo.jurusan}</Text>
                </>
              }
              left={(props) => (
                <Checkbox {...props} status={todo.completed ? "checked" : "unchecked"} onPress={() => toggleTodo(todo.id)} />
              )}
              right={(props) => (
                <Button {...props} mode="text" compact onPress={() => deleteTodo(todo.id)} textColor="red">
                  Delete
                </Button>
              )}
            />
          </Surface>
            )   )}
        </ScrollView>
      </SafeAreaView>
    );
}
