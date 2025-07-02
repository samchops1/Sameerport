import React, { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Code, Play, Sparkles, Zap, FileCode, Eye } from "lucide-react";

// Template definitions for different tool types
const TOOL_TEMPLATES = {
  "chat_app": {
    name: "Chat Application",
    keywords: ["chat", "messenger", "talk", "conversation", "message"],
    html: `<div class="chat-container">
    <div class="chat-header">
        <h2>AI Chat Demo</h2>
        <span class="status-indicator online">Online</span>
    </div>
    <div class="chat-messages" id="chatMessages">
        <div class="message received">Hello! How can I help you today?</div>
        <div class="message sent">I'm testing an AI chat app prototype.</div>
        <div class="message received">Looks like a good start! What features do you envision?</div>
    </div>
    <div class="chat-input-area">
        <input type="text" placeholder="Type your message..." class="message-input">
        <button class="send-button">Send</button>
    </div>
</div>`,
    css: `.chat-container {
    width: 100%;
    max-width: 400px;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 500px;
}
.chat-header {
    background-color: #007bff;
    color: white;
    padding: 15px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 1.1em;
}
.status-indicator {
    font-size: 0.8em;
    padding: 4px 8px;
    border-radius: 12px;
}
.status-indicator.online { background-color: #28a745; }
.chat-messages {
    flex-grow: 1;
    padding: 15px;
    overflow-y: auto;
    background-color: #f0f2f5;
}
.message {
    padding: 8px 12px;
    border-radius: 15px;
    margin-bottom: 10px;
    max-width: 80%;
    line-height: 1.4;
}
.message.received {
    background-color: #e2e6ea;
    align-self: flex-start;
    border-bottom-left-radius: 2px;
}
.message.sent {
    background-color: #007bff;
    color: white;
    align-self: flex-end;
    margin-left: auto;
    border-bottom-right-radius: 2px;
}
.chat-input-area {
    display: flex;
    padding: 15px;
    border-top: 1px solid #e0e0e0;
}
.message-input {
    flex-grow: 1;
    padding: 10px;
    border: 1px solid #ccc;
    border-radius: 20px;
    font-size: 1em;
    margin-right: 10px;
}
.send-button {
    background-color: #007bff;
    color: white;
    border: none;
    border-radius: 20px;
    padding: 10px 15px;
    cursor: pointer;
    font-size: 1em;
    transition: background-color 0.2s;
}
.send-button:hover { background-color: #0056b3; }`,
    js: `// JavaScript for Chat App Demo
document.addEventListener('DOMContentLoaded', () => {
    const messageInput = document.querySelector('.message-input');
    const sendButton = document.querySelector('.send-button');
    const chatMessages = document.getElementById('chatMessages');

    sendButton.addEventListener('click', () => {
        const messageText = messageInput.value.trim();
        if (messageText) {
            const newMessage = document.createElement('div');
            newMessage.className = 'message sent';
            newMessage.textContent = messageText;
            chatMessages.appendChild(newMessage);
            messageInput.value = '';
            chatMessages.scrollTop = chatMessages.scrollHeight;

            setTimeout(() => {
                const aiResponse = document.createElement('div');
                aiResponse.className = 'message received';
                aiResponse.textContent = "Thank you for your message! This is a demo response.";
                chatMessages.appendChild(aiResponse);
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }, 1000);
        }
    });

    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendButton.click();
        }
    });
});`
  },
  "todo_list": {
    name: "To-Do List Application",
    keywords: ["todo", "task", "list", "organizer", "checklist"],
    html: `<div class="todo-container">
    <h2>My To-Do List</h2>
    <div class="todo-input-area">
        <input type="text" placeholder="Add a new task..." class="task-input">
        <button class="add-task-button">Add Task</button>
    </div>
    <ul class="task-list" id="taskList">
        <li class="task-item">
            <input type="checkbox"> Buy groceries
            <button class="delete-task-button">×</button>
        </li>
        <li class="task-item completed">
            <input type="checkbox" checked> Finish AI project
            <button class="delete-task-button">×</button>
        </li>
        <li class="task-item">
            <input type="checkbox"> Call plumber
            <button class="delete-task-button">×</button>
        </li>
    </ul>
</div>`,
    css: `.todo-container {
    width: 100%;
    max-width: 450px;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    padding: 25px;
}
.todo-container h2 {
    text-align: center;
    color: #34495e;
    margin-bottom: 25px;
}
.todo-input-area {
    display: flex;
    margin-bottom: 25px;
}
.task-input {
    flex-grow: 1;
    padding: 10px 15px;
    border: 1px solid #ccc;
    border-radius: 5px;
    font-size: 1em;
    margin-right: 10px;
}
.add-task-button {
    background-color: #28a745;
    color: white;
    border: none;
    border-radius: 5px;
    padding: 10px 15px;
    cursor: pointer;
    font-size: 1em;
    transition: background-color 0.2s;
}
.add-task-button:hover { background-color: #218838; }
.task-list {
    list-style: none;
    padding: 0;
}
.task-item {
    background-color: #f8f9fa;
    border: 1px solid #e0e0e0;
    padding: 12px 15px;
    margin-bottom: 10px;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 1em;
    transition: all 0.3s ease;
}
.task-item input[type="checkbox"] {
    margin-right: 15px;
    transform: scale(1.3);
    cursor: pointer;
}
.task-item.completed {
    background-color: #e9f7ef;
    color: #6c757d;
    text-decoration: line-through;
    opacity: 0.7;
}
.delete-task-button {
    background-color: #dc3545;
    color: white;
    border: none;
    border-radius: 50%;
    width: 28px;
    height: 28px;
    font-size: 1.2em;
    cursor: pointer;
    transition: background-color 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
}
.delete-task-button:hover { background-color: #c82333; }`,
    js: `// JavaScript for To-Do List Demo
document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.querySelector('.task-input');
    const addTaskButton = document.querySelector('.add-task-button');
    const taskList = document.getElementById('taskList');

    addTaskButton.addEventListener('click', () => {
        const taskText = taskInput.value.trim();
        if (taskText) {
            const li = document.createElement('li');
            li.className = 'task-item';
            li.innerHTML = \`
                <input type="checkbox"> \${taskText}
                <button class="delete-task-button">×</button>
            \`;
            taskList.appendChild(li);
            taskInput.value = '';
        }
    });

    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTaskButton.click();
        }
    });
});`
  },
  "dashboard": {
    name: "Analytics Dashboard",
    keywords: ["dashboard", "analytics", "chart", "graph", "metrics", "stats"],
    html: `<div class="dashboard-container">
    <h1>Analytics Dashboard</h1>
    <div class="dashboard-grid">
        <div class="metric-card">
            <h3>Total Users</h3>
            <div class="metric-value">12,847</div>
            <div class="metric-change positive">+12.5%</div>
        </div>
        <div class="metric-card">
            <h3>Revenue</h3>
            <div class="metric-value">$48,392</div>
            <div class="metric-change positive">+8.2%</div>
        </div>
        <div class="metric-card">
            <h3>Conversion Rate</h3>
            <div class="metric-value">3.2%</div>
            <div class="metric-change negative">-2.1%</div>
        </div>
        <div class="metric-card">
            <h3>Page Views</h3>
            <div class="metric-value">89,234</div>
            <div class="metric-change positive">+15.7%</div>
        </div>
    </div>
    <div class="chart-section">
        <h3>Weekly Performance</h3>
        <div class="chart-placeholder">
            <div class="bar" style="height: 60%"></div>
            <div class="bar" style="height: 80%"></div>
            <div class="bar" style="height: 45%"></div>
            <div class="bar" style="height: 90%"></div>
            <div class="bar" style="height: 70%"></div>
            <div class="bar" style="height: 95%"></div>
            <div class="bar" style="height: 85%"></div>
        </div>
    </div>
</div>`,
    css: `.dashboard-container {
    width: 100%;
    max-width: 800px;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    padding: 30px;
}
.dashboard-container h1 {
    color: #2c3e50;
    margin-bottom: 30px;
    text-align: center;
}
.dashboard-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 20px;
    margin-bottom: 30px;
}
.metric-card {
    background-color: #f8f9fa;
    border-radius: 8px;
    padding: 20px;
    text-align: center;
    border-left: 4px solid #007bff;
}
.metric-card h3 {
    color: #6c757d;
    font-size: 0.9em;
    margin-bottom: 10px;
    text-transform: uppercase;
    font-weight: 600;
}
.metric-value {
    font-size: 2em;
    font-weight: bold;
    color: #2c3e50;
    margin-bottom: 5px;
}
.metric-change {
    font-size: 0.8em;
    font-weight: 600;
}
.metric-change.positive {
    color: #28a745;
}
.metric-change.negative {
    color: #dc3545;
}
.chart-section {
    background-color: #f8f9fa;
    border-radius: 8px;
    padding: 20px;
}
.chart-section h3 {
    color: #2c3e50;
    margin-bottom: 20px;
}
.chart-placeholder {
    display: flex;
    align-items: end;
    height: 200px;
    gap: 10px;
    padding: 20px;
    background-color: white;
    border-radius: 4px;
}
.bar {
    flex: 1;
    background: linear-gradient(to top, #007bff, #0056b3);
    border-radius: 4px 4px 0 0;
    min-height: 20px;
}`,
    js: `// JavaScript for Dashboard Demo
document.addEventListener('DOMContentLoaded', () => {
    // Simulate real-time data updates
    const metricValues = document.querySelectorAll('.metric-value');
    
    setInterval(() => {
        metricValues.forEach(value => {
            const currentValue = parseInt(value.textContent.replace(/[^0-9]/g, ''));
            const variation = Math.floor(Math.random() * 100) - 50;
            const newValue = Math.max(0, currentValue + variation);
            
            if (value.textContent.includes('$')) {
                value.textContent = '$' + newValue.toLocaleString();
            } else if (value.textContent.includes('%')) {
                value.textContent = (newValue / 1000).toFixed(1) + '%';
            } else {
                value.textContent = newValue.toLocaleString();
            }
        });
    }, 3000);
});`
  },
  "calculator": {
    name: "Calculator Application",
    keywords: ["calculator", "math", "compute", "calculate", "numbers"],
    html: `<div class="calculator-container">
    <div class="calculator-display">
        <div class="display-screen" id="display">0</div>
    </div>
    <div class="calculator-buttons">
        <button class="btn-clear" onclick="clearDisplay()">C</button>
        <button class="btn-operator" onclick="appendToDisplay('/')">/</button>
        <button class="btn-operator" onclick="appendToDisplay('*')">×</button>
        <button class="btn-operator" onclick="deleteLast()">⌫</button>
        
        <button class="btn-number" onclick="appendToDisplay('7')">7</button>
        <button class="btn-number" onclick="appendToDisplay('8')">8</button>
        <button class="btn-number" onclick="appendToDisplay('9')">9</button>
        <button class="btn-operator" onclick="appendToDisplay('-')">-</button>
        
        <button class="btn-number" onclick="appendToDisplay('4')">4</button>
        <button class="btn-number" onclick="appendToDisplay('5')">5</button>
        <button class="btn-number" onclick="appendToDisplay('6')">6</button>
        <button class="btn-operator" onclick="appendToDisplay('+')">+</button>
        
        <button class="btn-number" onclick="appendToDisplay('1')">1</button>
        <button class="btn-number" onclick="appendToDisplay('2')">2</button>
        <button class="btn-number" onclick="appendToDisplay('3')">3</button>
        <button class="btn-equals" onclick="calculateResult()" rowspan="2">=</button>
        
        <button class="btn-number btn-zero" onclick="appendToDisplay('0')">0</button>
        <button class="btn-number" onclick="appendToDisplay('.')">.</button>
    </div>
</div>`,
    css: `.calculator-container {
    width: 100%;
    max-width: 300px;
    background-color: #2c3e50;
    border-radius: 12px;
    box-shadow: 0 8px 25px rgba(0,0,0,0.3);
    padding: 20px;
}
.calculator-display {
    background-color: #34495e;
    border-radius: 8px;
    padding: 20px;
    margin-bottom: 20px;
}
.display-screen {
    background-color: #1a1a1a;
    color: #00ff00;
    font-family: 'Courier New', monospace;
    font-size: 2em;
    text-align: right;
    padding: 15px;
    border-radius: 4px;
    min-height: 40px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
}
.calculator-buttons {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
}
.calculator-buttons button {
    height: 60px;
    border: none;
    border-radius: 8px;
    font-size: 1.2em;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.2s;
}
.btn-number {
    background-color: #95a5a6;
    color: #2c3e50;
}
.btn-number:hover {
    background-color: #bdc3c7;
}
.btn-operator {
    background-color: #e67e22;
    color: white;
}
.btn-operator:hover {
    background-color: #f39c12;
}
.btn-equals {
    background-color: #e74c3c;
    color: white;
    grid-row: span 2;
}
.btn-equals:hover {
    background-color: #c0392b;
}
.btn-clear {
    background-color: #e74c3c;
    color: white;
}
.btn-clear:hover {
    background-color: #c0392b;
}
.btn-zero {
    grid-column: span 2;
}`,
    js: `// JavaScript for Calculator Demo
let display = document.getElementById('display');
let currentInput = '0';
let shouldResetDisplay = false;

function updateDisplay() {
    display.textContent = currentInput;
}

function appendToDisplay(value) {
    if (shouldResetDisplay) {
        currentInput = '0';
        shouldResetDisplay = false;
    }
    
    if (currentInput === '0' && value !== '.') {
        currentInput = value;
    } else {
        currentInput += value;
    }
    updateDisplay();
}

function clearDisplay() {
    currentInput = '0';
    updateDisplay();
}

function deleteLast() {
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
}

function calculateResult() {
    try {
        const result = eval(currentInput.replace('×', '*'));
        currentInput = result.toString();
        shouldResetDisplay = true;
        updateDisplay();
    } catch (error) {
        currentInput = 'Error';
        shouldResetDisplay = true;
        updateDisplay();
    }
}`
  },
  "form": {
    name: "Contact Form",
    keywords: ["form", "contact", "signup", "register", "input"],
    html: `<div class="form-container">
    <h2>Contact Us</h2>
    <form class="contact-form" id="contactForm">
        <div class="form-group">
            <label for="name">Full Name</label>
            <input type="text" id="name" name="name" required>
        </div>
        <div class="form-group">
            <label for="email">Email Address</label>
            <input type="email" id="email" name="email" required>
        </div>
        <div class="form-group">
            <label for="phone">Phone Number</label>
            <input type="tel" id="phone" name="phone">
        </div>
        <div class="form-group">
            <label for="subject">Subject</label>
            <select id="subject" name="subject" required>
                <option value="">Select a subject</option>
                <option value="general">General Inquiry</option>
                <option value="support">Technical Support</option>
                <option value="billing">Billing Question</option>
                <option value="partnership">Partnership</option>
            </select>
        </div>
        <div class="form-group">
            <label for="message">Message</label>
            <textarea id="message" name="message" rows="5" required></textarea>
        </div>
        <button type="submit" class="submit-button">Send Message</button>
    </form>
</div>`,
    css: `.form-container {
    width: 100%;
    max-width: 500px;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    padding: 30px;
}
.form-container h2 {
    color: #2c3e50;
    text-align: center;
    margin-bottom: 30px;
    font-size: 1.8em;
}
.contact-form {
    display: flex;
    flex-direction: column;
}
.form-group {
    margin-bottom: 20px;
}
.form-group label {
    display: block;
    margin-bottom: 5px;
    color: #34495e;
    font-weight: 600;
    font-size: 0.9em;
}
.form-group input,
.form-group select,
.form-group textarea {
    width: 100%;
    padding: 12px;
    border: 2px solid #e0e0e0;
    border-radius: 6px;
    font-size: 1em;
    transition: border-color 0.3s;
    font-family: inherit;
}
.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
    outline: none;
    border-color: #007bff;
}
.form-group textarea {
    resize: vertical;
    min-height: 100px;
}
.submit-button {
    background-color: #007bff;
    color: white;
    border: none;
    padding: 15px 30px;
    border-radius: 6px;
    font-size: 1.1em;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.3s;
    margin-top: 10px;
}
.submit-button:hover {
    background-color: #0056b3;
}
.success-message {
    background-color: #d4edda;
    color: #155724;
    padding: 15px;
    border-radius: 6px;
    margin-top: 20px;
    text-align: center;
    font-weight: 600;
}`,
    js: `// JavaScript for Contact Form Demo
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('contactForm');
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Simulate form submission
        const submitButton = form.querySelector('.submit-button');
        const originalText = submitButton.textContent;
        
        submitButton.textContent = 'Sending...';
        submitButton.disabled = true;
        
        setTimeout(() => {
            // Show success message
            const successMessage = document.createElement('div');
            successMessage.className = 'success-message';
            successMessage.textContent = 'Thank you! Your message has been sent successfully.';
            
            form.appendChild(successMessage);
            form.reset();
            
            submitButton.textContent = originalText;
            submitButton.disabled = false;
            
            // Remove success message after 5 seconds
            setTimeout(() => {
                if (successMessage.parentNode) {
                    successMessage.parentNode.removeChild(successMessage);
                }
            }, 5000);
        }, 2000);
    });
});`
  }
};

export default function AiToolMakerDemo() {
  const [userRequest, setUserRequest] = useState("");
  const [generatedTool, setGeneratedTool] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState("preview");

  const analyzeRequest = (request: string): any => {
    const lowercaseRequest = request.toLowerCase();
    
    // Find the best matching template based on keywords
    for (const [key, template] of Object.entries(TOOL_TEMPLATES)) {
      if (template.keywords.some(keyword => lowercaseRequest.includes(keyword))) {
        return { key, ...template };
      }
    }
    
    // Default fallback to todo list if no match found
    return { key: "todo_list", ...TOOL_TEMPLATES.todo_list };
  };

  const generateTool = async () => {
    if (!userRequest.trim()) return;
    
    setIsGenerating(true);
    
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const matchedTemplate = analyzeRequest(userRequest);
    setGeneratedTool(matchedTemplate);
    setActiveTab("preview");
    setIsGenerating(false);
  };

  const renderPreview = () => {
    if (!generatedTool) return null;

    return (
      <div className="w-full">
        <style dangerouslySetInnerHTML={{ __html: generatedTool.css }} />
        <div 
          dangerouslySetInnerHTML={{ __html: generatedTool.html }}
          className="border rounded-lg p-4 bg-gray-50"
        />
        <script dangerouslySetInnerHTML={{ __html: generatedTool.js }} />
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2">
          <Sparkles className="h-8 w-8 text-purple-600" />
          <h1 className="text-3xl font-bold text-gray-900">AI Tool Maker</h1>
        </div>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Describe any web application and watch AI instantly generate a working front-end prototype. 
          From chat apps to dashboards, bring your ideas to life in seconds.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Code className="h-5 w-5" />
            <span>Describe Your Tool</span>
          </CardTitle>
          <CardDescription>
            Tell the AI what kind of application you want to create. Try phrases like:
            "build a chat application", "create a todo list", "make a calculator", or "design a contact form"
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Example: Create a simple chat application with message bubbles and an input field..."
            value={userRequest}
            onChange={(e) => setUserRequest(e.target.value)}
            className="min-h-[100px]"
          />
          
          <div className="flex space-x-2">
            <Button 
              onClick={generateTool}
              disabled={isGenerating || !userRequest.trim()}
              className="flex items-center space-x-2"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4" />
                  <span>Generate Tool</span>
                </>
              )}
            </Button>
            
            {generatedTool && (
              <Badge variant="secondary" className="flex items-center space-x-1">
                <span>Generated:</span>
                <span className="font-semibold">{generatedTool.name}</span>
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {generatedTool && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileCode className="h-5 w-5" />
              <span>Generated: {generatedTool.name}</span>
            </CardTitle>
            <CardDescription>
              Your AI-generated front-end prototype is ready! Switch between tabs to see the live preview and source code.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="preview" className="flex items-center space-x-2">
                  <Eye className="h-4 w-4" />
                  <span>Preview</span>
                </TabsTrigger>
                <TabsTrigger value="html">HTML</TabsTrigger>
                <TabsTrigger value="css">CSS</TabsTrigger>
                <TabsTrigger value="js">JavaScript</TabsTrigger>
              </TabsList>
              
              <TabsContent value="preview" className="mt-6">
                <div className="border rounded-lg p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-[400px] flex items-center justify-center">
                  {renderPreview()}
                </div>
              </TabsContent>
              
              <TabsContent value="html" className="mt-6">
                <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                  <pre className="text-green-400 text-sm">
                    <code>{generatedTool.html}</code>
                  </pre>
                </div>
              </TabsContent>
              
              <TabsContent value="css" className="mt-6">
                <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                  <pre className="text-blue-400 text-sm">
                    <code>{generatedTool.css}</code>
                  </pre>
                </div>
              </TabsContent>
              
              <TabsContent value="js" className="mt-6">
                <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                  <pre className="text-yellow-400 text-sm">
                    <code>{generatedTool.js}</code>
                  </pre>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-3">
            <div className="bg-blue-100 rounded-full p-2">
              <Sparkles className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-blue-900 mb-2">How This AI Works</h3>
              <ul className="text-blue-800 space-y-1 text-sm">
                <li>• <strong>Natural Language Processing:</strong> Analyzes your request to identify the tool type</li>
                <li>• <strong>Template Matching:</strong> Uses keyword recognition to select appropriate code templates</li>
                <li>• <strong>Code Generation:</strong> Combines HTML, CSS, and JavaScript for working prototypes</li>
                <li>• <strong>Instant Preview:</strong> Renders live, interactive demos with functional components</li>
              </ul>
              <p className="text-blue-700 text-xs mt-3 italic">
                Note: This demo simulates AI-powered code generation using pre-built templates. 
                Real AI code generation would use advanced language models to create custom code.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}