import { Code } from 'lucide-react';

export default function ApiPage() {
  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center overflow-hidden" style={{ background: '#0A0A0F' }}>
        {/* Gradient Orbs Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="gradient-orb gradient-orb-purple w-[600px] h-[600px] -top-40 -left-40 animate-orb-float"></div>
          <div className="gradient-orb gradient-orb-cyan w-[500px] h-[500px] top-1/3 right-0 animate-orb-float" style={{ animationDelay: '-5s' }}></div>
          <div className="gradient-orb gradient-orb-indigo w-[400px] h-[400px] bottom-0 left-1/3 animate-orb-float" style={{ animationDelay: '-10s' }}></div>
        </div>

        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
          <div className="text-center">
            {/* Badge */}
            <div className="premium-badge mb-6 inline-flex items-center space-x-2 px-4 py-2 bg-[#111118] rounded-full border border-white/10">
              <Code className="w-4 h-4" />
              API Reference
            </div>

            <h1 className="text-display font-extrabold text-white mb-6 leading-tight">
              API Reference
            </h1>
            <p className="text-lg text-[#94A3B8] mb-8 max-w-xl mx-auto leading-relaxed">
              Complete reference for QuizGenius REST API endpoints
            </p>
          </div>
        </div>
      </section>

      {/* Content Sections */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Authentication Section */}
          <div>
            <h2 className="text-h2 font-bold text-white mb-6">
              Authentication
            </h2>
            <p className="text-[#94A3B8] mb-6">
              All API requests require authentication via Bearer token obtained from login endpoint.
            </p>
            
            {/* Register Endpoint */}
            <div className="api-endpoint mb-8 p-6 bg-[#111118] rounded-xl border border-white/5">
              <div className="flex items-center mb-4">
                <span className="bg-green-500 text-white px-3 py-1 rounded text-xs font-semibold mr-3">
                  POST
                </span>
                <span className="font-mono text-xs text-[#94A3B8]">
                  /api/v1/auth/register
                </span>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Register New User</h3>
              <p className="text-[#94A3B8] mb-4">
                Create a new teacher or student account.
              </p>
              <div className="space-y-2">
               <div className="flex mb-2">
                 <span className="w-20 font-mono text-xs text-[#64748B]">Request Body:</span>
                 <span className="text-xs text-[#94A3B8]">
                    {`{"email": "string", "password": "string", "name": "string", "role": "teacher|student"}`}
                 </span>
               </div>
               <div className="flex">
                 <span className="w-20 font-mono text-xs text-[#64748B]">Response:</span>
                 <span className="text-xs text-[#94A3B8]">
                    {`{""token"": ""string"", ""user"": { ""id"": ""string"", ""email"": ""string"", ""name"": ""string"", ""role"": ""string"" }}`}
                 </span>
               </div>
              </div>
            </div>

            {/* Login Endpoint */}
            <div className="api-endpoint mb-8 p-6 bg-[#111118] rounded-xl border border-white/5">
              <div className="flex items-center mb-4">
                <span className="bg-green-500 text-white px-3 py-1 rounded text-xs font-semibold mr-3">
                  POST
                </span>
                <span className="font-mono text-xs text-[#94A3B8]">
                  /api/v1/auth/login
                </span>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Login User</h3>
              <p className="text-[#94A3B8] mb-4">
                Authenticate user and receive access token.
              </p>
              <div className="space-y-2">
               <div className="flex mb-2">
                 <span className="w-20 font-mono text-xs text-[#64748B]">Request Body:</span>
                 <span className="text-xs text-[#94A3B8]">
                    {`{""email"": ""string"", ""password"": ""string""}`}
                 </span>
               </div>
               <div className="flex">
                 <span className="w-20 font-mono text-xs text-[#64748B]">Response:</span>
                 <span className="text-xs text-[#94A3B8]">
                    {`{""token"": ""string"", ""user"": { ""id"": ""string"", ""email"": ""string"", ""name"": ""string"", ""role"": ""string"" }}`}
                 </span>
               </div>
              </div>
            </div>
          </div>

          {/* Teacher Endpoints */}
          <div>
            <h2 className="text-h2 font-bold text-white mb-6">
              Teacher Endpoints
            </h2>
            <p className="text-[#94A3B8] mb-6">
              Endpoints for teachers to upload content and generate quizzes.
            </p>
            
            {/* Upload PDF Endpoint */}
            <div className="api-endpoint mb-8 p-6 bg-[#111118] rounded-xl border border-white/5">
              <div className="flex items-center mb-4">
                <span className="bg-blue-500 text-white px-3 py-1 rounded text-xs font-semibold mr-3">
                  POST
                </span>
                <span className="font-mono text-xs text-[#94A3B8]">
                  /api/v1/teacher/upload-pdf
                </span>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Upload PDF Document</h3>
              <p className="text-[#94A3B8] mb-4">
                Upload a PDF file for text extraction and processing.
              </p>
              <div className="space-y-2">
                <div className="flex mb-2">
                  <span className="w-20 font-mono text-xs text-[#64748B]">Request Body:</span>
                  <span className="text-xs text-[#94A3B8]">
                    multipart/form-data (file field: "pdf")
                  </span>
                </div>
                 <div className="flex">
                   <span className="w-20 font-mono text-xs text-[#64748B]">Response:</span>
                   <span className="text-xs text-[#94A3B8]">
                     {`{""token"": ""string"", ""user"": { ""id"": ""string"", ""email"": ""string"", ""name"": ""string"", ""role"": ""string"" }}`}
                   </span>
                 </div>
              </div>
            </div>

            {/* Generate Quiz Endpoint */}
            <div className="api-endpoint mb-8 p-6 bg-[#111118] rounded-xl border border-white/5">
              <div className="flex items-center mb-4">
                <span className="bg-blue-500 text-white px-3 py-1 rounded text-xs font-semibold mr-3">
                  POST
                </span>
                <span className="font-mono text-xs text-[#94A3B8]">
                  /api/v1/teacher/generate-quiz
                </span>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Generate Quiz from Document</h3>
              <p className="text-[#94A3B8] mb-4">
                Generate a multiple-choice quiz from an uploaded document.
              </p>
              <div className="space-y-2">
                 <div className="flex mb-2">
                   <span className="w-20 font-mono text-xs text-[#64748B]">Request Body:</span>
                   <span className="text-xs text-[#94A3B8]">
                     {`{""documentId"": ""string"", ""numQuestions"": ""number (1-50)"", ""difficulty"": ""easy|medium|hard""}`}
                   </span>
                 </div>
                 <div className="flex">
                   <span className="w-20 font-mono text-xs text-[#64748B]">Response:</span>
                   <span className="text-xs text-[#94A3B8]">
                      {`{""quizId"": ""string"", ""title"": ""string"", ""questions"": [{ ""id"": ""string"", ""question"": ""string"", ""options"": [""string""], ""correctAnswer"": ""number"", ""explanation"": ""string"" }]}`}
                   </span>
                 </div>
              </div>
            </div>
          </div>

          {/* Student Endpoints */}
          <div>
            <h2 className="text-h2 font-bold text-white mb-6">
              Student Endpoints
            </h2>
            <p className="text-[#94A3B8] mb-6">
              Endpoints for students to access and attempt quizzes.
            </p>
            
            {/* Available Quizzes Endpoint */}
            <div className="api-endpoint mb-8 p-6 bg-[#111118] rounded-xl border border-white/5">
              <div className="flex items-center mb-4">
                <span className="bg-purple-500 text-white px-3 py-1 rounded text-xs font-semibold mr-3">
                  GET
                </span>
                <span className="font-mono text-xs text-[#94A3B8]">
                  /api/v1/student/available-quizzes
                </span>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Get Available Quizzes</h3>
              <p className="text-[#94A3B8] mb-4">
                Retrieve list of quizzes available for the student to attempt.
              </p>
              <div className="space-y-2">
                <div className="flex mb-2">
                  <span className="w-20 font-mono text-xs text-[#64748B]">Request Body:</span>
                  <span className="text-xs text-[#94A3B8]">
                    None
                  </span>
                </div>
                 <div className="flex">
                   <span className="w-20 font-mono text-xs text-[#64748B]">Response:</span>
                   <span className="text-xs text-[#94A3B8]">
                      {`{""quizzes"": [{ ""id"": ""string"", ""title"": ""string"", ""documentName"": ""string"", ""createdAt"": ""string (ISO date)"" }]}`}
                   </span>
                 </div>
              </div>
            </div>
          </div>

          {/* Authentication Note */}
          <div className="mt-12 p-6 bg-[#111118] rounded-xl border border-white/5">
            <h3 className="text-lg font-semibold text-white mb-4">
              Authentication
            </h3>
            <p className="text-[#94A3B8] mb-4">
              All endpoints (except auth/register and auth/login) require an Authorization header:
            </p>
              <div className="font-mono text-xs bg-[#0A0A0F] p-4 rounded">
                Authorization: Bearer {"<your_access_token>"}
              </div>
            <p className="text-[#94A3B8] mt-4">
              Tokens expire after 24 hours. Use the refresh endpoint to obtain a new token.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}