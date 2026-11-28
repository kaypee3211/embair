#include <stdint.h>
#include <stdio.h>



typedef struct {
    uint8_t *buffer; //in struct u cant use array with unknown len
    int start;
    int end;
    const int maxLen;
} ringbuff;






int addToStruct(ringbuff *c, uint8_t data);

extern ringbuff siema; //the siema is 100% dont error with unknown values
//pointers
//struct and ->
//file h and file c