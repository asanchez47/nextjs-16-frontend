export async function GET() {
  
  const data = {response: "Hello from the route testing endpoint!"}
  return Response.json({ data })
}