import "./Login.css";
import { useState } from "react";
import type { FormEvent } from "react";
import{
    useNavigate,
}from "react-router-dom";
import{
    login,
}from "../../api/auth";
export default function Login(){
    const navigate = useNavigate();
    const [
        username,
        setUsername,
    ] = useState("");

    const [
        password,
        setPassword,
    ] = useState("");

    const [
        error,
        setError,
    ] = useState("");

    const [
        loading,
        setLoading,
    ] = useState(false);

    async function handleSubmit(
        event: FormEvent
    ){
        event.preventDefault();
        setError("");
        setLoading(true);
        try{
            const data = 
                await login(
                    username,
                    password
                );
            localStorage.setItem(
                "access_token",
                data.access
            );
            localStorage.setItem(
                "refresh_token",
                data.refresh
            );
            navigate("/dashboard");
        }catch (error) {

            console.error(
            "LOGIN ERROR:",
            error
            );

            setError(
            "Login failed."
            );
        }finally{
            setLoading(false);
        }

    }

return (

        <div className="login-page">

            <div className="login-card">

                <h1>
                    Factory ERP
                </h1>

                <p>
                    Sign in to your account
                </p>

                <form
                    onSubmit={handleSubmit}
                >

                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(event) =>
                            setUsername(
                                event.target.value
                            )
                        }
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(event) =>
                            setPassword(
                                event.target.value
                            )
                        }
                        required
                    />

                    {error && (
                        <p className="error">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Signing in..."
                            : "Login"}
                    </button>

                </form>

            </div>

        </div>
    );
}



