import React from 'react'
import { assets } from '../../assets/assets';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';
function CommentTableItem({ comment, fetchComments, setFilter }) {
  const {axios} = useAppContext();

  if (!comment) return null;

  const { blog = {}, createdAt, _id, isApproved } = comment;
  const BlogDate = createdAt ? new Date(createdAt) : null;

  const approveComment = async () => {
    try {
      const {data} = await axios.post('/api/admin/approve-comment', {_id: _id});
      if(data?.success){
        toast.success(data.message);
        fetchComments();
        // switch parent filter to Approved so the newly-approved comment appears
        if(typeof setFilter === 'function') setFilter('Approved');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }


    const deleteComment = async () => {
    try {
      const confirmed = window.confirm("Are you sure you want to delete this comment?");
      if(!confirmed) return;


      const {data} = await axios.post('/api/admin/delete-comment', {_id: _id});
      if(data?.success){
        toast.success(data.message);
        fetchComments();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <tr className='border-y border-gray-300'>
        <td className='px-6 py-4'>
            <b className='font-medium text-gray-600'>Blog</b> : {blog?.title} 
            <br/>
            <br />
            <b className='font-medium text-gray-600'>Name</b> : {comment.name}
            <br />
            <b className='font-medium text-gray-600'>Comment</b> : {comment.content}
        </td>
        <td className='px-6 py-4 max-sm:hidden'>
            {BlogDate ? BlogDate.toLocaleDateString() : '-'}
        </td>
        <td className='px-6 py-4'>
          <div className='inline-flex items-center gap-4'>
            {!isApproved ? (
              <img onClick={approveComment} src={assets.tick_icon} alt='approve' className='w-5 hover:scale-110 transition-all cursor-pointer' />
            ) : (
              <p className='text-xs border border-green-600 bg-green-100 text-green-600 rounded-full px-3 py-1'>Approved</p>
            )}
            <img onClick={deleteComment} src={assets.bin_icon} className='w-5 hover:scale-110 transition-all cursor-pointer' alt="" />
          </div>
        </td>

    </tr>
  )
}

export default CommentTableItem